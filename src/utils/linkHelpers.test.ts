import { describe, expect, it } from "vitest";
import { buildLinkUrl } from "./linkHelpers";

describe("buildLinkUrl", () => {
  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "  javascript:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "\u0000javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "custom:payload",
    "%6aavascript:alert(1)",
    "java%0ascript:alert(1)",
  ])("rejects an unsafe scheme in the template or row data: %j", (unsafeUrl) => {
    expect(buildLinkUrl({ linkTemplate: unsafeUrl }, "label", {})).toBeNull();
    for (const linkTemplate of ["{{value}}", "{{row.url}}", "{{url}}", "{{_id}}"]) {
      expect(buildLinkUrl({ linkTemplate }, unsafeUrl, { url: unsafeUrl, _id: unsafeUrl })).toBeNull();
    }
  });

  it("validates the scheme after substituting placeholders", () => {
    expect(buildLinkUrl({ linkTemplate: "{{value}}:alert(1)" }, "javascript", {})).toBeNull();
  });

  it.each([
    ["https://example.com/{{value}}", "docs", "https://example.com/docs"],
    ["http://example.com/{{value}}", "docs", "http://example.com/docs"],
    ["/orders/{{_id}}/items/{{row.itemId}}?name={{name}}", "unused", "/orders/order-1/items/item-2?name=Sample"],
    ["uploads/{{value}}", "report.pdf", "uploads/report.pdf"],
    ["?search={{value}}", "sample", "?search=sample"],
    ["#{{value}}", "details", "#details"],
    ["mailto:{{value}}", "buyer@example.com", "mailto:buyer@example.com"],
    ["tel:{{value}}", "+15551234567", "tel:+15551234567"],
    ["{{value}}", "buyer@example.com", "buyer@example.com"],
    ["{{value}}", "+15551234567", "+15551234567"],
    ["  https://example.com/{{value}}  ", "docs", "https://example.com/docs"],
  ])("preserves supported links: %s", (linkTemplate, fieldValue, expected) => {
    expect(buildLinkUrl({ linkTemplate }, fieldValue, {
      _id: "order-1", itemId: "item-2", name: "Sample",
    })).toBe(expected);
  });

  it.each(["", "   "])("rejects an empty resolved URL: %j", (fieldValue) => {
    expect(buildLinkUrl({ linkTemplate: "{{value}}" }, fieldValue, {})).toBeNull();
  });
});
