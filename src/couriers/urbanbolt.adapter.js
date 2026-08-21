import axios from "axios";
import {CourierInterface} from "./courier.interface.js";

const URBANEBOLT_COURIER_PARTNER = 'urbanebolt';
const GET_TOKEN = '/api/v1/auth/getToken/';
const CREATE_SHIPMENT = '/api/v1/services/manifest/';
const TRACK_SHIPMENT = '/api/v1/services/tracking-pub/';
const CANCEL_SHIPMENT = '/api/v1/services/cancel/';



export class UrbaneBoltAdapter extends CourierInterface {
  constructor(config) {
    super();

    this.config = config;

    this.client = axios.create({
      baseURL: process.env.URBANEBOLT_BASE_URL,
      timeout: config.timeout
    });

    this.token = null;
  }

  async authenticate() {
    try {
      /*
       * IMPORTANT:
       * Replace the endpoint/body below with the exact
       * authentication contract from the UrbaneBolt UAT
       * documentation supplied with the assignment.
       */

      const response = await this.client.post(GET_TOKEN, {
        username: this.config.username,
        password: this.config.password
      });

      this.token =
        response.data.token ||
        response.data.access_token;

      return this.token;
    } catch (error) {
      throw this.normalizeError(error, "AUTHENTICATION_FAILED");
    }
  }

  async getToken() {
    if (!this.token) {
      await this.authenticate();
    }

    return this.token;
  }

  parseAddress(prefix,address){
    return {
      [`${prefix}Name`]: address.name,
      [`${prefix}Mobile`]: address.phone.replace(/\D/g, '').slice(-10),
      [`${prefix}Email`]: (address.email),
      [`${prefix}Address`]: address.street,
      [`${prefix}City`]: address.city,
      [`${prefix}State`]: address.state,
      [`${prefix}AddressType`]: address.address_type,
      [`${prefix}Pincode`]: address.postal_code,
      [`${prefix}Country`]: address.country,
    };
  }

  createRequestParams(
    request,
    serviceType,
    paymentMode,
  ){
    const returnAddress = request.return_address ?? request.sender;
    const invoiceValue = request.invoice?.value ?? 0;
  
    return {
      customerCode: process.env.URBANEBOLT_CUSTOMER_CODE,
      orderNumber: request.order_id,
      orderId:request.order_id,
      serviceType: request?.service_type ?? serviceType,
      ...this.parseAddress('shpr', request.sender),
      ...this.parseAddress('cons', request.recipient),
      ...this.parseAddress('rtn', returnAddress),
      itemDescription: request.item.description,
      pieces: request.item.quantity,
      itemQuantity: request.item.quantity,
      weight: request.item.weight,
      ...(request.item.length === undefined ? {} : { length: request.item.length }),
      ...(request.item.breadth === undefined ? {} : { breadth: request.item.breadth }),
      ...(request.item.height === undefined ? {} : { height: request.item.height }),
      payMode: request?.payment?.mode ?? paymentMode,
      collectableValue: request.payment.amount_to_collect ?? 0,
      declaredValue: invoiceValue,
      invoiceValue,
      ...(request.invoice === undefined ? {} : {
        invoiceNumber: request.invoice.invoice_number,
        invoiceDate: request.invoice.invoice_date
      })
    };
  }

  async request(config, retryAuth = true) {
    try {
      const token = await this.getToken();

      return await this.client({
        ...config,
        headers: {
          ...(config.headers || {}),
          Authorization: `Bearer ${token}`
        }
      });
    } catch (error) {
      if (
        retryAuth &&
        error.response &&
        error.response.status === 401
      ) {
        this.token = null;

        await this.authenticate();

        return this.request(config, false);
      }

      throw error;
    }
  }

  async createShipment(order) {

    try {
      const payload = this.createRequestParams(order, 'NDD', 'COD');
      delete payload.orderId;
      const response = await this.request({
        method: "POST",
        url: CREATE_SHIPMENT,
        data: [payload]
      });

      return {
        orderId:payload.orderId,
        courierOrderId:
          response.data.orderId ||
          response.data.courier_order_id,

        awb:
          response.data.awb ||
          response.data.tracking_number,

        status: "CREATED",

        rawRequest: payload,
        rawResponse: response.data
      };
    } catch (error) {
      console.log(error);
      throw this.normalizeError(error, "CREATE_SHIPMENT_FAILED");
    }
  }

  async trackShipment(reference) {
    try {
      const response = await this.request({
        method: "GET",
        url: `${TRACK_SHIPMENT_PATH}?awb=${reference}`
      });

      return {
        status: this.normalizeStatus(response.data.status),
        rawResponse: response.data
      };
    } catch (error) {
      throw this.normalizeError(error, "TRACKING_FAILED");
    }
  }

  async cancelShipment(reference) {
    try {
      const response = await this.request({
        method: "POST",
        url: CANCEL_SHIPMENT,
        data:{
          awbs:reference
        }
      });

      return {
        status: "CANCELLED",
        rawResponse: response.data
      };
    } catch (error) {
      throw this.normalizeError(error, "CANCELLATION_FAILED");
    }
  }

  normalizeStatus(status) {
    const value = String(status || "").toUpperCase();

    const map = {
      CREATED: "CREATED",
      PICKED_UP: "PICKED_UP",
      PICKUP: "PICKED_UP",
      IN_TRANSIT: "IN_TRANSIT",
      TRANSIT: "IN_TRANSIT",
      DELIVERED: "DELIVERED",
      CANCELLED: "CANCELLED",
      CANCELED: "CANCELLED",
      FAILED: "FAILED"
    };

    return map[value] || "CREATED";
  }

  normalizeError(error, code) {
    const status = error.response?.status;

    const normalized = new Error(code);

    normalized.code = code;
    normalized.httpStatus = status >= 400 && status < 500
      ? 400
      : 502;

    normalized.courierStatus = status;

    return normalized;
  }
}

