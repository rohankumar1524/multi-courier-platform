import { z } from "zod";

// Zod schema for request body validation as per the given JSON object structure

const orderValidationSchema = z.object({
  order_id: z.string().min(1,'Order ID is required'),
  courier_partner: z.string().min(1,'Courier Partner is required'),
  service_type: z.string().min(1,'Service Type is required'),
  sender: z.object({
    name: z.string().min(1,'Sender Name is required'),
    phone: z.string().min(5,'Sender Phone is required'),
    email: z.string().email('Sender Email is required'),
    street: z.string().min(1,'Sender Street is required'),
    city: z.string().min(1,'Sender City is required'),
    state: z.string().min(1,'Sender State is required'),
    country: z.string().min(1,'Sender Country is required'),
    postal_code: z.string().min(4,'Sender Postal Code is required'),
    address_type: z.string().min(1,'Sender Address Type is required')
  }),
  recipient: z.object({
    name: z.string().min(1,'Recipient Name is required'),
    phone: z.string().min(5,'Recipient Phone is required'),
    email: z.string().email('Recipient Email is required'),
    street: z.string().min(1),
    city: z.string().min(1,'Recipient City is required'),
    state: z.string().min(1,'Recipient State is required'),
    country: z.string().min(1,'Recipient Country is required'),
    postal_code: z.string().min(4,'Recipient Postal Code is required'),
    address_type: z.string().min(1,'Sender Address Type is required')
  }),
  return_address: z.object({
    name: z.string().min(1,'Return Address Name is required'),
    phone: z.string().min(5,'Return Address Phone is required'),
    street: z.string().min(1,'Return Address Street is required'),
    city: z.string().min(1,'Return Address City is required'),
    state: z.string().min(1,'Return Address State is required'),
    country: z.string().min(1,'Return Address Country is required'),
    postal_code: z.string().min(4,'Return Address Postal Code is required'),
    address_type: z.string().min(1,'Sender Address Type is required')
  }),
  item: z.object({
    description: z.string().min(1,'Item Description is required'),
    quantity: z.number().int().positive('Item Quantity is required'),
    weight: z.number().positive('Item Weight is required'),
    length: z.number().positive('Item Length is required'),
    breadth: z.number().positive('Item Breadth is required'),
    height: z.number().positive('Item Height is required')
  }),
  payment: z.object({
    mode: z.enum(['PPD', 'COD', 'RVP', 'RVPQC'], 'Payment Mode is required'),
    amount_to_collect: z.number().nonnegative('Amount to Collect is required')
  }),
  invoice: z.object({
    invoice_number: z.string().min(1,'Invoice Number is required'),
    invoice_date: z.string().refine(
      (val) => /^\d{4}-\d{2}-\d{2}$/.test(val),
      {
        message: "Invalid date format, should be YYYY-MM-DD",
      }
    ),
    value: z.number().nonnegative('Invoice Value is required')
  })
});


function validateOrder(req, res, next) {
  const result =
    orderValidationSchema.safeParse(req.body);
    if (!result.success) {
      // Build an error object mapping each field to a specific error
      const fieldErrors = {};


      result.error.issues.forEach(issue => {
        const field = issue.path.join(".");
        if (!fieldErrors[field]) {
          fieldErrors[field] = [];
        }
        fieldErrors[field].push(issue.message);
      });

      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request",
          fields: fieldErrors
        }
      });
    }

  req.validatedBody = result.data;

  next();
}

export {
  orderValidationSchema,
  validateOrder
};