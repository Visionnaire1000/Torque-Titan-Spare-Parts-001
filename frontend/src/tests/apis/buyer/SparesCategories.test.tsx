import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import SedanTyres from "../../../components/buyer/categories/tyres/SedanTyres";

const { fetchMock, addItemMock, navigateMock } = vi.hoisted(() => ({
  fetchMock: vi.fn(),
  addItemMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock("../../../config", () => ({
  default: {
    API_BASE_URL: "http://test-api",
  },
}));

vi.stubGlobal("fetch", fetchMock);

vi.mock("../../../contexts/CartContext", () => ({
  useCart: () => ({
    addItem: addItemMock,
  }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, string>) => {
      const translations: Record<string, string> = {
        "common.somethingWentWrong": "Something went wrong",
        "buyerHomepage.loadSparePartsError": "Unable to load spare parts",
        "common.retry": "Retry",
        "common.for": "for",
        "common.addToCart": "Add to Cart",
        "categoriesCommon.backToHome": "Back to Home",
        "buyerNavbar.home": "Home",
        "categoriesCommon.allBrands": "All Brands",
        "categoriesCommon.allPrices": "All Prices",
        "categoriesCommon.priceLow": `Below ${options?.threshold ?? "15k"}`,
        "categoriesCommon.priceMedium": options?.range ?? "15k–30k",
        "categoriesCommon.priceHigh": `Above ${options?.threshold ?? "30k"}`,
        "categoriesCommon.backToAvailableParts": "Back to available parts",
        "categoriesCommon.previous": "Previous",
        "categoriesCommon.next": "Next",
        "productCategories.tyre": "Tyre",
        "productCategories.sedan": "Sedan",
        "sedanTyres.noItemsFound": "No tyres found",
      };

      return translations[key] ?? key;
    },
  }),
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

interface MockItem {
  id: string;
  image: string;
  brand: string;
  category: string;
  vehicle_type: string;
  buying_price: number;
  discount_percentage: number;
}

interface MockResponse {
  items: MockItem[];
  pages: number;
}

const mockItem: MockItem = {
  id: "1",
  brand: "Michelin",
  category: "tyre",
  vehicle_type: "sedan",
  buying_price: 20000,
  discount_percentage: 0,
  image: "/test.jpg",
};

const mockData: MockResponse = {
  items: [mockItem],
  pages: 1,
};

const renderComponent = (initialEntry = "/tyres/sedan") => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <SedanTyres />
    </MemoryRouter>
  );
};

beforeEach(() => {
  vi.clearAllMocks();

  fetchMock.mockResolvedValue({
    ok: true,
    json: async (): Promise<MockResponse> => mockData,
  });
});

describe("SedanTyres", () => {
  it("renders fetched tyres", async () => {
    renderComponent();

    expect(
      await screen.findByText("Michelin Tyre for Sedan")
    ).toBeInTheDocument();

    expect(screen.getByText("KES 20,000")).toBeInTheDocument();
  });

  it("fetches sedan tyres using the correct API parameters", async () => {
    renderComponent();

    await screen.findByText("Michelin Tyre for Sedan");

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(
        "/spareparts/?category=tyre&vehicle_type=sedan"
      )
    );
  });

  it("adds item to cart", async () => {
    renderComponent();

    const button = await screen.findByRole("button", {
      name: "Add to Cart",
    });

    fireEvent.click(button);

    expect(addItemMock).toHaveBeenCalledTimes(1);
    expect(addItemMock).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "1",
        brand: "Michelin",
      })
    );

    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("opens the brand dropdown and filters by selected brand", async () => {
    renderComponent();

    await screen.findByText("Michelin Tyre for Sedan");

    fireEvent.click(screen.getByText("All Brands"));

    fireEvent.click(screen.getByRole("button", { name: "Goodyear" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        expect.stringContaining("brand=Goodyear")
      );
    });
  });

  it("opens the price dropdown and filters by selected price", async () => {
    renderComponent();

    await screen.findByText("Michelin Tyre for Sedan");

    fireEvent.click(screen.getByText("All Prices"));

    fireEvent.click(screen.getByRole("button", { name: "Below 15k" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        expect.stringContaining("price=low")
      );
    });
  });

  it("shows the no items message when the API returns an empty list", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        items: [],
        pages: 1,
      }),
    });

    renderComponent();

    expect(await screen.findByText("No tyres found")).toBeInTheDocument();
  });

  it("shows an error state when fetching fails", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    });

    renderComponent();

    expect(
      await screen.findByText("Something went wrong")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Unable to load spare parts")
    ).toBeInTheDocument();
  });

  it("retries fetching tyres after an error", async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({}),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

    renderComponent();

    fireEvent.click(
      await screen.findByRole("button", { name: "Retry" })
    );

    expect(
      await screen.findByText("Michelin Tyre for Sedan")
    ).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("displays pagination when multiple pages are available", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        items: [mockItem],
        pages: 3,
      }),
    });

    renderComponent();

    await screen.findByText("Michelin Tyre for Sedan");

    expect(
      screen.getByRole("button", { name: "Previous" })
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Next" })
    ).toBeEnabled();

    expect(screen.getByRole("button", { name: "2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "3" })).toBeInTheDocument();
  });

  it("moves to the next page", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [mockItem],
        pages: 3,
      }),
    });

    renderComponent();

    await screen.findByText("Michelin Tyre for Sedan");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        expect.stringContaining("page=2")
      );
    });
  });

  it("returns to available parts when filters are selected", async () => {
    renderComponent();

    await screen.findByText("Michelin Tyre for Sedan");

    fireEvent.click(screen.getByText("All Brands"));
    fireEvent.click(screen.getByRole("button", { name: "Michelin" }));

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Back to available parts",
      })
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        expect.not.stringContaining("brand=Michelin")
      );
    });
  });
});
