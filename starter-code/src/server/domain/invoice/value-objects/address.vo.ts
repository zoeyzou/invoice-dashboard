/**
 * Address Value Object
 * Represents a physical address
 */

export class Address {
  constructor(
    public readonly street: string,
    public readonly city: string,
    public readonly postCode: string,
    public readonly country: string
  ) {
    if (!street.trim()) {
      throw new Error("Street address is required");
    }
    if (!city.trim()) {
      throw new Error("City is required");
    }
    if (!postCode.trim()) {
      throw new Error("Post code is required");
    }
    if (!country.trim()) {
      throw new Error("Country is required");
    }
  }

  static fromPartial(data: Partial<Address>): Address | null {
    if (!data.street || !data.city || !data.postCode || !data.country) {
      return null;
    }
    return new Address(data.street, data.city, data.postCode, data.country);
  }

  toJSON() {
    return {
      street: this.street,
      city: this.city,
      postCode: this.postCode,
      country: this.country,
    };
  }
}
