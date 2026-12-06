import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import Button from "../components/admin/components/ui/button/Button";

describe("admin button", () => {
  it("renders its children and disabled state", () => {
    const markup = renderToStaticMarkup(
      <Button disabled type="submit">
        Save changes
      </Button>,
    );

    assert.match(markup, /<button/);
    assert.match(markup, /Save changes/);
    assert.match(markup, /disabled/);
    assert.match(markup, /opacity-50/);
  });
});
