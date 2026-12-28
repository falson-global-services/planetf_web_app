import type { ShopService } from "./useShop";

/** Services this customer has bought on this phone, so the menu keeps them even while selling is off. */
const key = (service: ShopService) => (service === "esim" ? "pf-has-esim" : `pf-has-${service}`);

export const owns = (service: ShopService) => {
  try {
    return localStorage.getItem(key(service)) === "1";
  } catch {
    return false;
  }
};

export const remember = (service: ShopService, has: boolean) => {
  try {
    if (has) localStorage.setItem(key(service), "1");
    else localStorage.removeItem(key(service));
  } catch {
    // private browsing: the menu just follows the shop
  }
};
