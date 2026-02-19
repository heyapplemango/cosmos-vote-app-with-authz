export const formatDecimal = (numberString: string, decimalPlaces: number = 4): string => {
  if (isNaN(Number(numberString))) {
    return 'Invalid Number';
  }

  const [integerPart, fractionalPart] = numberString.split('.');

  const formattedIntegerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (!fractionalPart) {
    return formattedIntegerPart;
  }

  const formattedFractionalPart = fractionalPart.slice(0, decimalPlaces);

  return `${formattedIntegerPart}.${formattedFractionalPart}`;
};
