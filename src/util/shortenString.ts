const shortenString = (str: string, firstChars = 15, lastChars = 5): string => {
  if (str.length <= firstChars + lastChars) {
    return str;
  }
  return str.substring(0, firstChars) + `...` + str.substring(str.length - lastChars);
};
export default shortenString;
