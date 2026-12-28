import { hasEsim } from "@/hooks/queries/useEsims";
import { useServiceOff, useShop } from "@/hooks/queries/useShop";
import { isShown, MenuItem } from "./menu";

/** Which menu items this customer should see. */
export const useShown = () => {
  const isOff = useServiceOff();
  // Only after the shop has answered, so the server and the browser draw the same first page
  const owns = !!useShop().data && hasEsim();
  return (item: MenuItem) => isShown(item, isOff, owns);
};
