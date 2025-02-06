import { Logout } from "../services/CommonServices";

describe("Logout", () => {
  beforeEach(() => {
    Object.defineProperty(window, "sessionStorage", {
      value: {
        setItem: jest.fn(),
      },
      writable: true,
    });

    Object.defineProperty(window, "localStorage", {
      value: {
        clear: jest.fn(),
      },
      writable: true,
    });
    
    delete window.location;
    window.location = { assign: jest.fn() };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("should set sessionStorage item, clear localStorage", () => {
    Logout();
    expect(window.sessionStorage.setItem).toHaveBeenCalledWith("logout", "true");
    expect(window.localStorage.clear).toHaveBeenCalled();
  });
});
