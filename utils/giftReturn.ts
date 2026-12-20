const KEY = "pf_gift";
const ONE_HOUR = 60 * 60 * 1000;

/** Remember that someone came to send a gift while they log in or join, which can take several pages. */
export const rememberGift = () => {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {}
};

export const forgetGift = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {}
};

export const pendingGift = (): boolean => {
  try {
    const age = Date.now() - Number(localStorage.getItem(KEY) || 0);
    return age >= 0 && age < ONE_HOUR;
  } catch {
    return false;
  }
};
