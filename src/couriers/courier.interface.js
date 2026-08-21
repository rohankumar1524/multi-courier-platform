export class CourierInterface {
    async authenticate() {
      throw new Error("authenticate() not implemented");
    }
  
    async createShipment(order) {
      throw new Error("createShipment() not implemented");
    }
  
    async trackShipment(reference) {
      throw new Error("trackShipment() not implemented");
    }
  
    async cancelShipment(reference) {
      throw new Error("cancelShipment() not implemented");
    }
}
  
