import * as yup from "yup";

/** A pasted name can bring spaces and invisible characters along. */
const tidy = (value?: string) => value?.replace(/[\p{Cc}\p{Cf}]/gu, "").trim();

export const signUpSchema = yup.object().shape({
  user_name: yup
    .string()
    .transform(tidy)
    .required("Username is required")
    .max(50, "Use a shorter username")
    .matches(/^[A-Za-z0-9._-]+$/, "Use only letters, numbers, dots, dashes and underscores"),
  full_name: yup
    .string()
    .required("Full Name is required")
    .matches(
      /^\s*[\p{L}\p{M}'’.-]+(\s+[\p{L}\p{M}'’.-]+)+\s*$/u, // also Adébáyọ̀, Ade-Bello, O'Neil and middle names
      "Full name must include First and Last Name separated by a space"
    ),
  phoneno: yup
    .string()
    .matches(
      /^0[0-9]{10}$/,
      "Phone number must start with 0 and be 11 digits long"
    )
    .required("Phone number is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup
    .string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password"), undefined], "Passwords must match"),
  referral: yup.string().transform(tidy),
  agreeTerms: yup.boolean().oneOf([true], "You must agree to terms and policy"),
});

export const codeSignInSchema = yup.object().shape({
  user_name: yup.string(),
  code: yup.string().required("Enter code sent to your email"),
});

export const signInSchema = yup.object().shape({
  user_name: yup.string().required("Username is required"),
  password: yup.string().required("Password is required"),
});

export const addReferalSchema = yup.object().shape({
  referral: yup.string().required("Referal code is required"),
});
export const walletTransferSchema = yup.object().shape({
  user_name: yup.string(),
  amount: yup
    .number()
    .typeError("Amount must be a number")
    .positive("Amount must be a positive number")
    .test(
      "max-balance",
      "Amount exceeds wallet balance",
      function (value: any) {
        const { wallet } = this.options.context as { wallet: number };
        return value <= wallet;
      }
    )
    .required("Kindly input the amount"),

  reference: yup.string(),
  narration: yup.string().required("narration field is required"),
});

export const bonusTransferSchema = yup.object().shape({
  wallet: yup.string(),
  amount: yup
    .number()
    .typeError("Amount must be a number")
    .positive("Amount must be a positive number")
    .test("max-balance", "Amount exceeds Bonus balance", function (value: any) {
      const { commission } = this.options.context as { commission: number };
      return value <= commission;
    })
    .required("Kindly input the amount"),

  // narration: yup.string().required("narration field is required"),
});

export const usernameValidationSchema = yup.object().shape({
  user_name: yup.string().required("Receipient Username  is required"),
});

export const changePasswordSchema = yup.object().shape({
  o_password: yup
    .string()
    .required("Old Password is required")
    .min(8, "Password must be at least 8 characters"),
  n_password: yup
    .string()
    .required("New Password is required")
    .min(8, "Password must be at least 8 characters"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("n_password"), undefined], "Password must match"),
  email: yup.string(),
});

export const setNewPasswordSchema = yup.object().shape({
  email: yup.string().required("Email is required"),
  code: yup.string().required("Reset code is required"),
  password: yup
    .string()
    .required("New password is required")
    .min(8, "Password must be at least 8 characters"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password"), undefined], "Passwords must match"),
});

export type SetNewPasswordFormValues = yup.InferType<typeof setNewPasswordSchema>;

export const changePinSchema = yup.object().shape({
  o_pin: yup
    .string()
    // .matches(
    //   /^0[0-9]{10}$/,
    //   "Pin number must be a number"
    // )
    .required("Current Pin is required"),
  n_pin: yup
    .string()
    // .matches(
    //   /^0[0-9]{10}$/,
    //   "Pin number must be a number"
    // )
    .required("New Pin is required"),
  confirmPin: yup
    .string()
    .oneOf([yup.ref("n_pin"), undefined], "Pin must match"),
});

export const buyCGBundleSchema = yup.object().shape({
  bundle_id: yup.string(),
  paywith: yup.string(),
  // receipt: yup.string(),
});

export const transferCGBundleSchema = yup.object().shape({
  cgwallet_id: yup.string(),
  user_name: yup.string().required("Username or Phone number is required"),
  amount: yup.number().required("Amount is required"),
});

export const forgotPasswordSchemaOne = yup.object().shape({
  email: yup.string().required("Select a Provider"),
});

export const VerifyEmailSchema = yup.object().shape({
  email: yup.string(),
});

export const VerifyIdentitySchema = yup.object().shape({
  email: yup.string().required("kindly input your email address"),
  street: yup.string(),
  city: yup.string(),
  state: yup.string(),
  dob: yup.string(),
});

export const VerifyOtpSchema = yup.object().shape({
  email: yup.string(),

  code: yup
    .string()
    .required("Otp is required")
    .test("is-valid-otp", "Enter the code from your email, numbers only", (code) => {
      if (Number(code)) {
        return true;
      }
      return false;
    }),
});

export const verifyBVNSchema = yup.object().shape({
  email: yup.string(),
  bvn: yup
    .string()
    .required("Number is required")
    .test("is-valid-phone", "Not a valid number", (bvn) => {
      if (Number(bvn) && bvn.length >= 10 && bvn.length <= 11) {
        return true;
      }
      return false;
    }),
});

export const verifyNINSchema = yup.object().shape({
  email: yup.string(),

  nin: yup
    .string()
    .required("NIN is required")
    .test("is-valid-phone", "Not a valid phone number", (nin) => {
      if (Number(nin) && nin.length >= 10 && nin.length <= 11) {
        return true;
      }
      return false;
    }),
});

export const reportSchema = yup.object().shape({
  date: yup.string(),
});

export const upgradeToResellerSchema = yup.object().shape({
  full_name: yup.string().required("Full Name is Required"),
  company_name: yup.string().required("Kindly Enter Your Business Name"),
  dob: yup.string(),
  website: yup.string(),
  bvn: yup
    .string()
    .required("BVN is required")
    .test("is-valid-phone", "Not a valid phone number", (bvn) => {
      if (Number(bvn) && bvn.length >= 10 && bvn.length <= 11) {
        return true;
      }
      return false;
    }),
    pin: yup.string(),
});

export const bizVeificationSchema = yup.object().shape({
  biz: yup.string().required("Kindly Enter Your Business Name"),
  ref: yup.string(),
  pin: yup.string(),
});

export const buyAirtimeSchema = yup.object().shape({
  provider: yup.string(),
  discount: yup.string(),
  amount: yup
    .number()
    .typeError("Amount must be a number")
    .positive("Amount must be a positive number")
    .test(
      "max-balance",
      "Amount exceeds wallet balance",
      function (value: any) {
        const { wallet } = this.options.context as { wallet: number };
        return value <= wallet;
      }
    )
    .required("Kindly input the amount"),
  payment: yup.string(),
  promo: yup.string(),
  ref: yup.string(),
  pin: yup.string(),
  number: yup
    .string()
    .matches(
      /^0[0-9]{10}$/,
      "Phone number must start with 0 and be 11 digits long"
    )
    .required("Phone numbers are required")
    .test("is-valid-phone", "Not a valid phone numbers", (phones: string) => {
      // Validate each phone number in the string
      const phoneArray = phones.split(",");
      return phoneArray.every((phone) => {
        return (
          !isNaN(Number(phone)) && phone.length >= 10 && phone.length <= 11
        );
      });
    }),
});

export const buyAirtimePinSchema = yup.object().shape({
  network: yup.string(),
  amount: yup
    .number()
    .typeError("Amount must be a number")
    .positive("Amount must be a positive number")
    .test(
      "max-balance",
      "Amount exceeds wallet balance",
      function (value: any) {
        const { wallet } = this.options.context as { wallet: number };
        return value <= wallet;
      }
    )
    .required("Kindly input the amount"),
  quantity: yup
    .number()
    .typeError("Quantity must be a number")
    .positive("Quantity must be a positive number"),
  payment: yup.string(),
  promo: yup.string(),
  ref: yup.string(),
  pin: yup.string(),
});

export const convertAirtimeSchema = yup.object().shape({
  network: yup.string(),
  discount: yup.number(),
  revNumber: yup.string(),
  code: yup.string(),
  receiver: yup.string(),
  pin: yup.string(),
  amount: yup
    .string()
    .required("Amount is required")
    .test(
      "is-valid-number",
      "Amount must be a valid number",
      (value: string) => {
        if (!isNaN(Number(value))) {
          return true;
        }
        return false;
      }
    ),

  payment: yup.string(),
  promo: yup.string(),
  ref: yup.string(),
  number: yup
    .string()
    .required("Phone number is required")
    .matches(
      /^0[0-9]{10}$/,
      "Phone number must start with 0 and be 11 digits long"
    )
    .test("is-valid-phone", "Not a valid phone number", (phone: string) => {
      if (!isNaN(Number(phone)) && phone.length >= 10 && phone.length <= 11) {
        return true;
      }
      return false;
    }),
  accountNumber: yup
    .string()
    .notRequired()
    .test(
      "is-valid-account-number",
      "Account number must be a valid number",
      (value: string | undefined | null) => {
        if (value === null || value === undefined || value === "") return true;
        return (
          !isNaN(Number(value)) && value.length >= 10 && value.length <= 11
        );
      }
    ),
});

export const buyDataSchema = yup.object().shape({
  coded: yup.string(),
  name: yup.string(),
  amount: yup.string(),
  network: yup.string(),
  payment: yup.string(),
  promo: yup.string(),
  ref: yup.string(),
  pin: yup.string(),
  number: yup
    .string()
    .required("Phone numbers are required")
    .matches(
      /^0[0-9]{10}$/,
      "Phone number must start with 0 and be 11 digits long"
    )
    .test("is-valid-phone", "Not a valid phone numbers", (phones: string) => {
      // Validate each phone number in the string
      const phoneArray = phones.split(",");
      return phoneArray.every((phone) => {
        return (
          !isNaN(Number(phone)) && phone.length >= 10 && phone.length <= 11
        );
      });
    }),
});

export const buyBettingSchema = yup.object().shape({
  coded: yup.string(),
  name: yup.string(),
  amount: yup.string(),
  network: yup.string(),
  payment: yup.string(),
  promo: yup.string(),
  ref: yup.string(),
  pin: yup.string(),
  number: yup
    .string()
    .required("Phone number is required")
    .matches(
      /^0[0-9]{10}$/,
      "Phone number must start with 0 and be 11 digits long"
    )
    .test("is-valid-phone", "Not a valid phone number", (phone: string) => {
      if (!isNaN(Number(phone)) && phone.length >= 10 && phone.length <= 11) {
        return true;
      }
      return false;
    }),
});

export const buyCheckerSchema = yup.object().shape({
  coded: yup.string(),
  quantity: yup.string(),
  amount: yup.string(),
  payment: yup.string(),
  promo: yup.string(),
  ref: yup.string(),
  pin: yup.string(),
  cumulativeAmount: yup.string(),
  number: yup
    .string()
    .required("Phone number is required")
    .matches(
      /^0[0-9]{10}$/,
      "Phone number must start with 0 and be 11 digits long"
    )
    .test("is-valid-phone", "Not a valid phone number", (phone) => {
      if (Number(phone) && phone.length >= 10 && phone.length <= 11) {
        return true;
      }
      return false;
    }),
});

export const buyTvSchema = yup.object().shape({
  coded: yup.string(),
  type: yup.string(),
  price: yup.string(),
  name: yup.string(),
  payment: yup.string(),
  promo: yup.string(),
  ref: yup.string(),
  pin: yup.string(),
  number: yup
    .string()
    .required("IUC number is required")
    .test("is-valid-phone", "Not a valid IUC number", (phone) => {
      if (Number(phone) && phone.length >= 10 && phone.length <= 11) {
        return true;
      }
      return false;
    }),
});

export const buyElectricitySchema = yup.object().shape({
  provider: yup.string(),
  payment: yup.string(),
  promo: yup.string(),
  ref: yup.string(),
  pin: yup.string(),
  amount: yup
    .number()
    .typeError("Amount must be a number")
    .positive("Amount must be a positive number")
    .test(
      "max-balance",
      "Amount exceeds wallet balance",
      function (value: any) {
        const { wallet } = this.options.context as { wallet: number };
        return value <= wallet;
      }
    )
    .required("Kindly input the amount"),
  number: yup.string().required("Meter number is required"),
  // .test("is-valid-phone", "Not a valid phone number", (phone) => {
  //   if (Number(phone) && phone.length >= 10 && phone.length <= 11) {
  //     return true;
  //   }
  //   return false;
  // }),
  phone: yup
    .string()
    .required("Phone number is required")
    .matches(
      /^0[0-9]{10}$/,
      "Phone number must start with 0 and be 11 digits long"
    )
    .test("is-valid-phone", "Not a valid phone number", (phone) => {
      if (Number(phone) && phone.length >= 10 && phone.length <= 11) {
        return true;
      }
      return false;
    }),
});

export const validateTvSchema = yup.object().shape({
  provider: yup.string(),
  service: yup.string(),
  number: yup
    .string()
    .required("Meter number is required")
    .test("is-valid-phone", "Not a IUC number", (phone) => {
      if (Number(phone) && phone.length >= 10 && phone.length <= 11) {
        return true;
      }
      return false;
    }),
  phone: yup
    .string()
    .matches(
      /^0[0-9]{10}$/,
      "Phone number must start with 0 and be 11 digits long"
    )
    .required("Phone number is required")
    .test("is-valid-phone", "Not a valid phone number", (phone) => {
      if (Number(phone) && phone.length >= 10 && phone.length <= 11) {
        return true;
      }
      return false;
    }),
});

export type SignUpFormValues = yup.InferType<typeof signUpSchema>;

export type AddReferalFormValues = yup.InferType<typeof addReferalSchema>;
export type WalletTransferFormValues = yup.InferType<
  typeof walletTransferSchema
>;
export type BonusTransferFormValues = yup.InferType<typeof bonusTransferSchema>;
export type UsernameVaidationFormValues = yup.InferType<
  typeof usernameValidationSchema
>;

export type CGFormValues = yup.InferType<typeof buyCGBundleSchema>;

export type CGFormTransferValues = yup.InferType<typeof transferCGBundleSchema>;

export type SigninFormValues = yup.InferType<typeof signInSchema>;

export type CodeSigninFormValues = yup.InferType<typeof codeSignInSchema>;

export type ChangePinFormValues = yup.InferType<typeof changePinSchema>;

export type UpgradeToResellerFormValues = yup.InferType<
  typeof upgradeToResellerSchema
>;

export type BizFormValues = yup.InferType<typeof bizVeificationSchema>;

export type ChangePasswordFormValues = yup.InferType<
  typeof changePasswordSchema
>;

export type ReportFormValues = yup.InferType<typeof reportSchema>;

export type ForgotPasswordFormOneValues = yup.InferType<
  typeof forgotPasswordSchemaOne
>;

export type BvnFormValues = yup.InferType<typeof verifyBVNSchema>;
export type NinFormValues = yup.InferType<typeof verifyNINSchema>;

export type VerifyEmailFormValues = yup.InferType<typeof VerifyEmailSchema>;
export type VerifyIdentityFormValues = yup.InferType<
  typeof VerifyIdentitySchema
>;

export type BuyAirtimeFormValues = yup.InferType<typeof buyAirtimeSchema>;
export type BuyAirtimePinFormValues = yup.InferType<typeof buyAirtimePinSchema>;

export type ConvertAirtimeFormValues = yup.InferType<
  typeof convertAirtimeSchema
>;

export type BuyDataFormValues = yup.InferType<typeof buyDataSchema>;
export type BuyBettingFormValues = yup.InferType<typeof buyBettingSchema>;

export type BuyCheckerFormValues = yup.InferType<typeof buyCheckerSchema>;

export type BuyTvFormValues = yup.InferType<typeof buyTvSchema>;

export type ValidateTvFormValues = yup.InferType<typeof validateTvSchema>;

export type BuyElectricityFormValues = yup.InferType<
  typeof buyElectricitySchema
>;
export type VerifyOtpFormValues = yup.InferType<typeof VerifyOtpSchema>;

export type AuthFormTypes =
  | SignUpFormValues
  | AddReferalFormValues
  | WalletTransferFormValues
  | BonusTransferFormValues
  | UsernameVaidationFormValues
  | VerifyOtpFormValues
  | VerifyEmailFormValues
  | VerifyIdentityFormValues
  | SigninFormValues
  | CodeSigninFormValues
  | UpgradeToResellerFormValues
  | ChangePinFormValues
  | ChangePasswordFormValues
  | CGFormValues
  | CGFormTransferValues
  | ForgotPasswordFormOneValues
  | BuyAirtimeFormValues
  | BuyAirtimePinFormValues
  | BuyDataFormValues
  | BuyBettingFormValues
  | BuyTvFormValues
  | BuyElectricityFormValues
  | BuyCheckerFormValues
  | ConvertAirtimeFormValues
  | ReportFormValues
  | BvnFormValues
  | BizFormValues
  | NinFormValues
  | ValidateTvFormValues;

export type AuthFormFields =
  | keyof SignUpFormValues
  | keyof AddReferalFormValues
  | keyof UsernameVaidationFormValues
  | keyof WalletTransferFormValues
  | keyof BonusTransferFormValues
  | keyof UpgradeToResellerFormValues
  | keyof VerifyEmailFormValues
  | keyof VerifyIdentityFormValues
  | keyof VerifyOtpFormValues
  | keyof SigninFormValues
  | keyof CodeSigninFormValues
  | keyof ChangePinFormValues
  | keyof ChangePasswordFormValues
  | keyof CGFormValues
  | keyof CGFormTransferValues
  | keyof ForgotPasswordFormOneValues
  | keyof BuyAirtimeFormValues
  | keyof BuyDataFormValues
  | keyof BuyBettingFormValues
  | keyof BuyTvFormValues
  | keyof BuyElectricityFormValues
  | keyof BuyCheckerFormValues
  | keyof ValidateTvFormValues
  | keyof ReportFormValues
  | keyof BvnFormValues
  | keyof BizFormValues
  | keyof NinFormValues
  | keyof ValidateTvFormValues;
