const fieldLabels: Record<string, string> = {
  productCode: 'Product Code',
  productName: 'Product Name',
  productType: 'Product Type',
  countryCodeList: 'Country Codes',
  mccList: 'MCC List',
  netPrice: 'Net Price',
  periodType: 'Period Type',
  usagePeriod: 'Usage Period',
  validityPeriod: 'Validity Period',
  dataLimited: 'Data Limited',
  dataTotal: 'Total Data',
  dataUnit: 'Data Unit',
  highSpeed: 'High Speed Data',
  limitSpeed: 'Speed Limit',
  activeType: 'Activation Type',
  ruleDesc: 'Rule Description',
  cardType: 'Card Type',
  lastModifiedTime: 'Last Modified Time',
};

export function getSyncReportFieldLabel(field: string): string {
  if (fieldLabels[field]) {
    return fieldLabels[field];
  }

  return field
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, (character) => character.toUpperCase());
}
