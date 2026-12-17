import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Registration from "../../../components/shared/auth/Registration";

const {
  navigateMock,
  sendOtpMock,
  verifyOtpMock,
  resendOtpMock,
  googleOauthMock,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  sendOtpMock: vi.fn(),
  verifyOtpMock: vi.fn(),
  resendOtpMock: vi.fn(),
  googleOauthMock: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );

  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock("../../../contexts/AuthContext", () => ({
  useAuth: () => ({
    sendRegistrationOtp: sendOtpMock,
    verifyRegistrationOtp: verifyOtpMock,
    resendOtp: resendOtpMock,
    GoogleOauth: googleOauthMock,
    user: null,
    isAuthenticated: false,
    otpSent: false,
    otpCountdown: 0,
    resendLoading: false,
  }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "auth.registration.title": "Create Account",
        "auth.registration.emailPlaceholder": "Email address",
        "auth.registration.passwordPlaceholder": "Password",
        "auth.registration.register": "Register",
        "auth.registration.sendingOtp": "Sending OTP...",
        "auth.registration.otpSentTo": "An OTP has been sent to",
        "auth.registration.otpPlaceholder": "Enter OTP",
        "auth.registration.resendOtp": "Resend OTP",
        "auth.registration.resendingOtp": "Resending OTP...",
        "auth.registration.verifyOtp": "Verify OTP",
        "auth.registration.verifying": "Verifying...",
        "auth.registration.alreadyHaveAccount": "Already have an account?",
        "auth.registration.login": "Login",
        "auth.errors.invalidEmail": "Enter a valid email address",
        "auth.errors.invalidPassword":
          "Password must contain at least 8 characters, one uppercase letter, one number and one special character",
        "auth.login.showPassword": "Show password",
        "auth.login.hidePassword": "Hide password",
        "auth.common.or": "OR",
        "auth.common.continueWithGoogle": "Continue with Google",
        "auth.common.googleLoading": "Loading...",
      };

      if (key === "auth.registration.resendCountdown") {
        return `Resend available in ${options?.seconds} seconds`;
      }

      return translations[key] ?? key;
    },
  }),
}));

const renderComponent = () =>
  render(
    <MemoryRouter>
      <Registration />
    </MemoryRouter>
  );

const enterValidRegistrationDetails = () => {
  fireEvent.change(screen.getByPlaceholderText("Email address"), {
    target: { value: "test@gmail.com" },
  });

  fireEvent.change(screen.getByPlaceholderText("Password"), {
    target: { value: "Password@1" },
  });
};

beforeEach(() => {
  vi.clearAllMocks();

  sendOtpMock.mockResolvedValue(true);
  verifyOtpMock.mockResolvedValue(true);
  resendOtpMock.mockResolvedValue(true);
  googleOauthMock.mockResolvedValue(true);

  vi.stubGlobal("scrollTo", vi.fn());

  Object.defineProperty(window, "scrollTo", {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });

  vi.stubGlobal("console", {
    ...console,
    error: vi.fn(),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Registration Component", () => {
  it("renders step 1 form", () => {
    renderComponent();

    expect(
      screen.getByRole("heading", { name: "Create Account" })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Email address")
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Password")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Register" })
    ).toBeInTheDocument();
  });

  it("validates email format", async () => {
    renderComponent();

    fireEvent.change(screen.getByPlaceholderText("Email address"), {
      target: { value: "invalidemail" },
    });

    expect(
      await screen.findByText("Enter a valid email address")
    ).toBeInTheDocument();

    expect(sendOtpMock).not.toHaveBeenCalled();
  });

  it("validates password rules", async () => {
    renderComponent();

    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "123" },
    });

    expect(
      await screen.findByText(
        /Password must contain at least 8 characters/i
      )
    ).toBeInTheDocument();

    expect(sendOtpMock).not.toHaveBeenCalled();
  });

  it("sends OTP and moves to step 2", async () => {
    renderComponent();

    enterValidRegistrationDetails();

    fireEvent.click(
      screen.getByRole("button", { name: "Register" })
    );

    await waitFor(() => {
      expect(sendOtpMock).toHaveBeenCalledTimes(1);
      expect(sendOtpMock).toHaveBeenCalledWith(
        "test@gmail.com",
        "Password@1"
      );
    });

    expect(
      await screen.findByPlaceholderText("Enter OTP")
    ).toBeInTheDocument();

    expect(
      screen.getByText("test@gmail.com")
    ).toBeInTheDocument();
  });
});
