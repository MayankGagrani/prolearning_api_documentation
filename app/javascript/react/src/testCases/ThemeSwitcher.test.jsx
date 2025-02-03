import { render, screen, act } from "@testing-library/react";
import { useDispatch, useSelector } from "react-redux";
import * as chameleonjs from "chameleonjs"; // Mock the external dependency
import ThemeSwitcher from "../theme/ThemSwitcher";
import {setTheme, setColorTheme } from "../redux";

// Mocks
jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

jest.mock("chameleonjs");

describe("MyComponent", () => {
  let dispatch;

  beforeEach(() => {
    dispatch = jest.fn();
    useDispatch.mockReturnValue(dispatch);
    useSelector.mockReturnValue("ocean"); // Assuming the default theme is "ocean"
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch setTheme with 'ocean' if no theme is returned by loadBrand", async () => {
    // Mock loadBrand to return a resolved promise with no theme
    chameleonjs.loadBrand.mockResolvedValue({ theme: null });

    await act(async () => {
      render(<ThemeSwitcher />);
    });

    // Check that the correct action is dispatched
    expect(dispatch).toHaveBeenCalledWith(setTheme("ocean"));
  });

  // it("should dispatch setTheme with the brand's theme if provided", async () => {
  //   // Mock loadBrand to return a resolved promise with a specific theme
  //   chameleonjs.loadBrand.mockResolvedValue({ theme: "dark" });

  //   await act(async () => {
  //     render(<ThemeSwitcher />);
  //   });

  //   // Check that setTheme was dispatched with the correct theme
  //   expect(dispatch).toHaveBeenCalledWith(setTheme("dark"));
  // });

  it("should dispatch setColorTheme if a matching theme is found in ThemeList", async () => {
    // Mock loadBrand to return a theme "dark"
    chameleonjs.loadBrand.mockResolvedValue({ theme: "dark" });
  
    // Assuming ThemeList has a matching theme
    const ThemeList = { 
      themeList: {
        dark: { 
          dark: "#005a75",
          default: "#007fad",
          light: "#0093c4",
          lighter: "#3bbbe3",
          lightest: "#eaf7fc",
        }
      }
    };
  
    // Override the global ThemeList for testing
    global.ThemeList = ThemeList;
  
    await act(async () => {
      render(<ThemeSwitcher />);
    });
  
    // Dispatch setColorTheme action with the entire theme object
    expect(dispatch).toHaveBeenCalledWith(setColorTheme({
      dark: "#005a75",
      default: "#007fad",
      light: "#0093c4",
      lighter: "#3bbbe3",
      lightest: "#eaf7fc",
    }));
  });
  

  it("should not dispatch setColorTheme if no matching theme is found", async () => {
    // Mock loadBrand to return a theme "nonExistentTheme"
    chameleonjs.loadBrand.mockResolvedValue({ theme: "nonExistentTheme" });

    // Override the global ThemeList to simulate no match
    const ThemeList = { themeList: {} };
    global.ThemeList = ThemeList;

    await act(async () => {
      render(<ThemeSwitcher />);
    });

    // Check that setColorTheme is NOT called
    expect(dispatch).not.toHaveBeenCalledWith(setColorTheme());
  });

  it("should log an error when loadBrand fails", async () => {
    // Mock loadBrand to reject with an error
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    chameleonjs.loadBrand.mockRejectedValue(new Error("Failed to load"));

    await act(async () => {
      render(<ThemeSwitcher />);
    });

    // Ensure error is logged to the console
    expect(consoleErrorSpy).toHaveBeenCalledWith("Failed to load Chameleon theme:", expect.any(Error));
    
    // Clean up
    consoleErrorSpy.mockRestore();
  });
});
