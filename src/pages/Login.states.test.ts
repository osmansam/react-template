// @vitest-environment jsdom
import { createElement as h } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import Login from "./Login";

const mocks = vi.hoisted(() => ({
  config: {
    data: {
      schemaName: "users",
      loginFields: [{ name: "email", displayName: "Email" }],
      registerFields: [{ name: "email", displayName: "Email" }],
      isRegisterActive: true,
      isGoogleLoginActive: false,
    } as
      | {
          schemaName: string;
          loginFields: { name: string; displayName?: string; isHashed?: boolean }[];
          registerFields: { name: string; displayName?: string; isHashed?: boolean }[];
          isRegisterActive: boolean;
          isGoogleLoginActive: boolean;
        }
      | undefined,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  },
  login: vi.fn(),
  register: vi.fn(),
  loginPending: false,
  loginError: undefined as unknown,
}));

vi.mock("../utils/api/auth", () => ({
  useLogin: (_redirectPath: unknown, onError?: (error: unknown) => void) => ({
    login: (payload: unknown) => {
      mocks.login(payload);
      if (mocks.loginError) onError?.(mocks.loginError);
    },
    isPending: mocks.loginPending,
  }),
  useRegister: () => ({ register: mocks.register, isPending: false }),
  getLoginConfigFieldLabel: (field: { displayName?: string; name: string }) =>
    field.displayName || field.name,
  useLoginConfig: () => mocks.config,
}));
vi.mock("../utils/api/errorMessage", () => ({
  getApiErrorMessage: (error: { response?: { data?: { message?: string } } }, fallback: string) =>
    error?.response?.data?.message || fallback,
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (value: string) => value }),
}));

afterEach(() => {
  cleanup();
  mocks.config = {
    data: {
      schemaName: "users",
      loginFields: [{ name: "email", displayName: "Email" }],
      registerFields: [{ name: "email", displayName: "Email" }],
      isRegisterActive: true,
      isGoogleLoginActive: false,
    },
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  };
  mocks.login.mockReset();
  mocks.register.mockReset();
  mocks.loginError = undefined;
  mocks.loginPending = false;
});

const renderLogin = () =>
  render(
    h(
      MemoryRouter,
      { initialEntries: ["/t/acme/p/portal/login"] },
      h(QueryClientProvider, { client: new QueryClient() }, h(Login)),
    ),
  );

it("announces loading and offers a retry when sign-in configuration fails", async () => {
  mocks.config = { ...mocks.config, data: undefined, isLoading: true };
  const view = renderLogin();
  expect(screen.getByRole("status").textContent).toContain("Loading sign-in options");
  expect(screen.queryByLabelText("Email")).toBeNull();

  mocks.config = {
    ...mocks.config,
    data: undefined,
    isLoading: false,
    isError: true,
    refetch: vi.fn(),
  };
  view.unmount();
  renderLogin();
  expect(screen.getByRole("alert").textContent).toContain(
    "Sign-in is temporarily unavailable",
  );
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(mocks.config.refetch).toHaveBeenCalledTimes(1);
});

it("shows sign-in failures inline without clearing entered values", () => {
  mocks.loginError = { response: { data: { message: "Invalid credentials" } } };
  renderLogin();
  const email = screen.getByLabelText("Email") as HTMLInputElement;
  fireEvent.change(email, { target: { value: "alice@example.test" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
  expect(screen.getByRole("alert").textContent).toContain("Invalid credentials");
  expect(document.activeElement).toBe(screen.getByRole("alert"));
  expect(email.value).toBe("alice@example.test");
});

it("retains optional registration compatibility and clears stale errors when switching modes", () => {
  mocks.loginError = { response: { data: { message: "Invalid credentials" } } };
  renderLogin();
  fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
  expect(screen.getByRole("alert")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("button", { name: "Sign Up" })).toBeTruthy();
  expect(screen.getByLabelText("Email")).toBeTruthy();
});

it("skips registry mutation while a submission is pending", async () => {
  mocks.loginPending = true;
  renderLogin();
  fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
  await waitFor(() => expect(mocks.login).not.toHaveBeenCalled());
});
