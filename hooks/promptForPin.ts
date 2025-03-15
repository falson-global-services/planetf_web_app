// utils/promptForPin.ts
import Swal from "sweetalert2";

export const promptForPin = async (): Promise<string | null> => {
  try {
    const result = await Swal.fire({
      title: "Enter Transaction Pin",
      input: "password",
      inputAttributes: {
        autocapitalize: "off",
        autocorrect: "off",
      },
      showCancelButton: true,
      confirmButtonText: "Submit",
      showLoaderOnConfirm: true,
      preConfirm: (pin) => {
        if (!pin) {
          Swal.showValidationMessage("Transaction Pin is required");
          return null;
        }
        return pin;
      },
      allowOutsideClick: () => !Swal.isLoading(),
    });

    if (result.isConfirmed && result.value) {
      return result.value; // Return the pin
    }

    return null; // If canceled or no pin
  } catch (error) {
    console.error("Error prompting for PIN:", error);
    return null;
  }
};
