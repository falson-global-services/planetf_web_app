import { owns } from "@/hooks/queries/owned";
import { useWrap } from "@/hooks/queries/useWrap";
import { useServiceOff, useShop } from "@/hooks/queries/useShop";
import { isShown, MenuItem } from "./menu";

/** Which menu items this customer should see. */
export const useShown = () => {
  const isOff = useServiceOff();
  // Only after the shop has answered, so the server and the browser draw the same first page
  const known = !!useShop().data;
  const { data: wrap } = useWrap();
  return (item: MenuItem) => (item.wrap ? !!wrap : true) && isShown(item, isOff, known && !!item.service && owns(item.service));
};
