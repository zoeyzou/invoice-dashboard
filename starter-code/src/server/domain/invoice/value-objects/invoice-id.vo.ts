/**
 * Invoice ID Value Object
 * Format: 2 uppercase letters + 4 digits (e.g., "RT3080")
 */

export class InvoiceId {
  private static readonly PATTERN = /^[A-Z]{2}\d{4}$/;

  private constructor(private readonly value: string) {
    if (!InvoiceId.PATTERN.test(value)) {
      throw new Error(`Invalid invoice ID format: ${value}. Expected format: XX####`);
    }
  }

  static create(value: string): InvoiceId {
    return new InvoiceId(value.toUpperCase());
  }

  static generate(): InvoiceId {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const numbers = "0123456789";

    const randomLetters =
      letters[Math.floor(Math.random() * letters.length)]! +
      letters[Math.floor(Math.random() * letters.length)]!;

    const randomNumbers = Array.from({ length: 4 }, () =>
      numbers[Math.floor(Math.random() * numbers.length)]
    ).join("");

    return new InvoiceId(randomLetters + randomNumbers);
  }

  toString(): string {
    return this.value;
  }

  equals(other: InvoiceId): boolean {
    return this.value === other.value;
  }
}
