import { describe, expect, it } from "vitest";
import { bookingSchema } from "@/lib/booking-schema";

const valid = {
  name: "Ramesh Patel",
  phone: "+91 98765 43210",
  email: "",
  city: "Ahmedabad",
  service: "sundarkand",
  preferred_dates: "",
  audience: "",
  message: "",
  language: "gu",
  website: "",
};

describe("booking request rules", () => {
  it("accepts a request with name, phone, city and a katha", () => {
    expect(bookingSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects a request without a name, phone or city", () => {
    expect(bookingSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...valid, phone: "" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...valid, city: "" }).success).toBe(false);
  });
  it("rejects an unknown katha and a filled spam trap", () => {
    expect(bookingSchema.safeParse({ ...valid, service: "donation" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...valid, website: "http://spam" }).success).toBe(false);
  });
});
