
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const html = readFileSync(
  resolve("public/index.html"), "utf8"
);

const script = readFileSync(
  resolve("public/app.js"), "utf8"
);

describe("Status 200 - Authentication Page Unit Tests", () => {
  let fetchMock;
  let cleanup = [];

  beforeEach(() => {
    localStorage.clear();
    history.replaceState(null, "", "/index.html");

    const parsed = new DOMParser().parseFromString(
      html, "text/html"
    );

    document.body.innerHTML = parsed.body.innerHTML;
    document.body.dataset.page = "auth";

    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    for (const target of [document, window]) {
      const original = target.addEventListener;

      vi.spyOn(target, "addEventListener")
        .mockImplementation(function (type, listener, options) {
          cleanup.push(() =>
            target.removeEventListener(type, listener, options)
          );

          return original.call(this, type, listener, options);
        });
    }

    window.eval(script);

    document.dispatchEvent(new Event("DOMContentLoaded"));
  });

  afterEach(() => {
    cleanup.forEach((remove) => remove());
    cleanup = [];
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function submitForm(id) {
    document.getElementById(id).dispatchEvent(
      new Event("submit", {
        bubbles: true,
        cancelable: true,
      })
    );
  }

  function fieldError(formId, fieldName) {
    return document.querySelector(
      `#${formId} [data-error-for="${fieldName}"]`
    ).textContent;
  }

  it("01 - Displays the login form by default", () => {
    expect(document.getElementById("login-form").hidden)
      .toBe(false);

    expect(document.getElementById("register-form").hidden)
      .toBe(true);
  });

  it("02 - Switches to the registration form", () => {
    document.getElementById("tab-register").click();

    expect(document.getElementById("register-form").hidden)
      .toBe(false);

    expect(document.getElementById("login-form").hidden)
      .toBe(true);
  });

  it("03 - Rejects empty login fields", () => {
    submitForm("login-form");

    expect(fieldError("login-form", "email"))
      .toBe("Email is required");

    expect(fieldError("login-form", "password"))
      .toBe("Password is required");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("04 - Rejects an invalid email address", () => {
    document.getElementById("login-email").value =
      "invalid-email";

    document.getElementById("login-password").value =
      "Password123!";

    submitForm("login-form");

    expect(fieldError("login-form", "email"))
      .toBe("Enter a valid email address");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("05 - Rejects a registration password below 8 characters", () => {
    document.getElementById("tab-register").click();

    document.getElementById("register-name").value =
      "Test User";

    document.getElementById("register-email").value =
      "test@example.com";

    document.getElementById("register-password").value =
      "123";

    document.getElementById("register-confirm").value =
      "123";

    submitForm("register-form");

    expect(fieldError("register-form", "password"))
      .toBe("Password must be at least 8 characters");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("06 - Rejects mismatched passwords", () => {
    document.getElementById("tab-register").click();

    document.getElementById("register-name").value =
      "Test User";

    document.getElementById("register-email").value =
      "test@example.com";

    document.getElementById("register-password").value =
      "Password123!";

    document.getElementById("register-confirm").value =
      "DifferentPassword123!";

    submitForm("register-form");

    expect(fieldError("register-form", "confirm"))
      .toBe("Passwords do not match");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("07 - Saves authentication information", () => {
    window.Status200.Auth.save({
      token: "test-token",
      name: "Test User",
      email: "test@example.com",
    });

    expect(window.Status200.Auth.getToken())
      .toBe("test-token");

    expect(window.Status200.Auth.getUser().name)
      .toBe("Test User");
  });

  it("08 - Clears authentication information", () => {
    window.Status200.Auth.save({
      token: "test-token",
      name: "Test User",
    });

    window.Status200.Auth.clear();

    expect(window.Status200.Auth.getToken()).toBeNull();
    expect(window.Status200.Auth.getUser()).toBeNull();
  });

  it("09 - Rejects a malformed authentication token", () => {
    localStorage.setItem("token", "invalid-token");

    expect(window.Status200.Auth.isSignedIn())
      .toBe(false);
  });

  it("10 - Rejects an expired authentication token", () => {
    const payload = btoa(JSON.stringify({
      exp: Math.floor(Date.now() / 1000) - 3600,
    }));

    localStorage.setItem(
      "token", `header.${payload}.signature`
    );

    expect(window.Status200.Auth.isSignedIn())
      .toBe(false);
  });
});
