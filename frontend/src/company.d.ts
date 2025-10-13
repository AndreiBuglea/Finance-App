export interface CompanySearch {
  currency: string;
  exchange: string;
  name: string;
  exchangeFullName: string;
  symbol: string;
}



export interface CompanyKeyRatios {
  dividendYielTTM: number;
  dividendYielPercentageTTM: number;
  peRatioTTM: number;
  pegRatioTTM: number;
  payoutRatioTTM: number;
  currentRatioTTM: number;
  quickRatioTTM: number;
  cashRatioTTM: number;
  daysOfSalesOutstandingTTM: number;
  daysOfInventoryOutstandingTTM: number;
  operatingCycleTTM: number;
  daysOfPayablesOutstandingTTM: number;
  cashConversionCycleTTM: number;
  grossProfitMarginTTM: number;
  operatingProfitMarginTTM: number;
  pretaxProfitMarginTTM: number;
  netProfitMarginTTM: number;
  effectiveTaxRateTTM: number;
  returnOnAssetsTTM: number;
  returnOnEquityTTM: number;
  returnOnCapitalEmployedTTM: number;
  netIncomePerEBTTTM: number;
  ebtPerEbitTTM: number;
  ebitPerRevenueTTM: number;
  debtRatioTTM: number;
  debtEquityRatioTTM: number;
  longTermDebtToCapitalizationTTM: number;
  totalDebtToCapitalizationTTM: number;
  interestCoverageTTM: number;
  cashFlowToDebtRatioTTM: number;
  companyEquityMultiplierTTM: number;
  receivablesTurnoverTTM: number;
  payablesTurnoverTTM: number;
  inventoryTurnoverTTM: number;
  fixedAssetTurnoverTTM: number;
  assetTurnoverTTM: number;
  operatingCashFlowPerShareTTM: number;
  freeCashFlowPerShareTTM: number;
  cashPerShareTTM: number;
  operatingCashFlowSalesRatioTTM: number;
  freeCashFlowOperatingCashFlowRatioTTM: number;
  cashFlowCoverageRatiosTTM: number;
  shortTermCoverageRatiosTTM: number;
  capitalExpenditureCoverageRatioTTM: number;
  dividendPaidAndCapexCoverageRatioTTM: number;
  priceBookValueRatioTTM: number;
  priceToBookRatioTTM: number;
  priceToSalesRatioTTM: number;
  priceEarningsRatioTTM: number;
  priceToFreeCashFlowsRatioTTM: number;
  priceToOperatingCashFlowsRatioTTM: number;
  priceCashFlowRatioTTM: number;
  priceEarningsToGrowthRatioTTM: number;
  priceSalesRatioTTM: number;
  dividendYieldTTM: number;
  enterpriseValueMultipleTTM: number;
  priceFairValueTTM: number;
  dividendPerShareTTM: number;
}






//----------------------------------------------------
export interface CompanyKeyMetrics {
 // capexPerShareTTM(capexPerShareTTM: any): unknown;
    symbol: string;
marketCap: number;
enterpriseValueTTM: number;
evToSalesTTM: number;
evToOperatingCashFlowTTM: number;
evToFreeCashFlowTTM: number;
evToEBITDATTM: number;
netDebtToEBITDATTM: number;
currentRatioTTM: number;
incomeQualityTTM: number;
grahamNumberTTM: number;
grahamNetNetTTM: number;
taxBurdenTTM: number;
interestBurdenTTM: number;
workingCapitalTTM: number;
investedCapitalTTM: number;
returnOnAssetsTTM: number;
operatingReturnOnAssetsTTM: number;
returnOnTangibleAssetsTTM: number;
returnOnEquityTTM: number;
returnOnInvestedCapitalTTM: number;
returnOnCapitalEmployedTTM: number;
earningsYieldTTM: number;
freeCashFlowYieldTTM: number;
capexToOperatingCashFlowTTM: number;
capexToDepreciationTTM: number;
capexToRevenueTTM: number;
salesGeneralAndAdministrativeToRevenueTTM: number;
researchAndDevelopementToRevenueTTM: number;
stockBasedCompensationToRevenueTTM: number;
intangiblesToTotalAssetsTTM: number;
averageReceivablesTTM: number;
averagePayablesTTM: number;
averageInventoryTTM: number;
daysOfSalesOutstandingTTM: number;
daysOfPayablesOutstandingTTM: number;
daysOfInventoryOutstandingTTM: number;
operatingCycleTTM: number;
cashConversionCycleTTM: number;
freeCashFlowToEquityTTM: number;
freeCashFlowToFirmTTM: number;
tangibleAssetValueTTM: number;
netCurrentAssetValueTTM: number;

}

export interface CompanyIncomeStatement {
date: string;
symbol: string;
reportedCurrency: string;
cik: string;
filingDate: string;
acceptedDate: string;
fiscalYear: string;
period: string;
revenue: number;
costOfRevenue: number;
grossProfit: number;
researchAndDevelopmentExpenses: number;
generalAndAdministrativeExpenses: number;
sellingAndMarketingExpenses: number;
sellingGeneralAndAdministrativeExpenses: number;
otherExpenses: number;
operatingExpenses: number;
costAndExpenses: number;
netInterestIncome: number;
interestIncome: number;
interestExpense: number;
depreciationAndAmortization: number;
ebitda: number;
ebit: number;
nonOperatingIncomeExcludingInterest: number;
operatingIncome: number;
totalOtherIncomeExpensesNet: number;
incomeBeforeTax: number;
incomeTaxExpense: number;
netIncomeFromContinuingOperations: number;
netIncomeFromDiscontinuedOperations: number;
otherAdjustmentsToNetIncome: number;
netIncome: number;
netIncomeDeductions: number;
bottomLineNetIncome: number;
eps: number;
epsDiluted: number;
weightedAverageShsOut: number;
weightedAverageShsOutDil: number;

}

export interface CompanyBalanceSheet {
date: string;
symbol: string;
reportedCurrency: string;
cik: string;
filingDate: string;
acceptedDate: string;
fiscalYear: string;
period: string;
cashAndCashEquivalents: number;
shortTermInvestments: number;
cashAndShortTermInvestments: number;
netReceivables: number;
accountsReceivables: number;
otherReceivables: number;
inventory: number;
prepaids: number;
otherCurrentAssets: number;
totalCurrentAssets: number;
propertyPlantEquipmentNet: number;
goodwill: number;
intangibleAssets: number;
goodwillAndIntangibleAssets: number;
longTermInvestments: number;
taxAssets: number;
otherNonCurrentAssets: number;
totalNonCurrentAssets: number;
otherAssets: number;
totalAssets: number;
totalPayables: number;
accountPayables: number;
otherPayables: number;
accruedExpenses: number;
shortTermDebt: number;
capitalLeaseObligationsCurrent: number;
taxPayables: number;
deferredRevenue: number;
otherCurrentLiabilities: number;
totalCurrentLiabilities: number;
longTermDebt: number;
deferredRevenueNonCurrent: number;
deferredTaxLiabilitiesNonCurrent: number;
otherNonCurrentLiabilities: number;
totalNonCurrentLiabilities: number;
otherLiabilities: number;
capitalLeaseObligations: number;
totalLiabilities: number;
treasuryStock: number;
preferredStock: number;
commonStock: number;
retainedEarnings: number;
additionalPaidInCapital: number;
accumulatedOtherComprehensiveIncomeLoss: number;
otherTotalStockholdersEquity: number;
totalStockholdersEquity: number;
totalEquity: number;
minorityInterest: number;
totalLiabilitiesAndTotalEquity: number;
totalInvestments: number;
totalDebt: number;
netDebt: number;

}

export interface CompanyCashFlow {
date: string;
symbol: string;
reportedCurrency: string;
cik: string;
filingDate: string;
acceptedDate: string;
fiscalYear: string;
period: string;
netIncome: number;
depreciationAndAmortization: number;
deferredIncomeTax: number;
stockBasedCompensation: number;
changeInWorkingCapital: number;
accountsReceivables: number;
inventory: number;
accountsPayables: number;
otherWorkingCapital: number;
otherNonCashItems: number;
netCashProvidedByOperatingActivities: number;
investmentsInPropertyPlantAndEquipment: number;
acquisitionsNet: number;
purchasesOfInvestments: number;
salesMaturitiesOfInvestments: number;
otherInvestingActivities: number;
netCashProvidedByInvestingActivities: number;
netDebtIssuance: number;
longTermNetDebtIssuance: number;
shortTermNetDebtIssuance: number;
netStockIssuance: number;
netCommonStockIssuance: number;
commonStockIssuance: number;
commonStockRepurchased: number;
netPreferredStockIssuance: number;
netDividendsPaid: number;
commonDividendsPaid: number;
preferredDividendsPaid: number;
otherFinancingActivities: number;
netCashProvidedByFinancingActivities: number;
effectOfForexChangesOnCash: number;
netChangeInCash: number;
cashAtEndOfPeriod: number;
cashAtBeginningOfPeriod: number;
operatingCashFlow: number;
capitalExpenditure: number;
freeCashFlow: number;
incomeTaxesPaid: number;
interestPaid: number;

}

export interface CompanyProfile {
symbol: string
price: number
marketCap: number
beta: number
lastDividend: number
range: string
change: number
changePercentage: number
volume: number
averageVolume: number
companyName: string
currency: string
cik: string
isin: string
cusip: string
exchangeFullName: string
exchange: string
industry: string
website: string
description: string
ceo: string
sector: string
country: string
fullTimeEmployees: string
phone: string
address: string
city: string
state: string
zip: string
image: string
ipoDate: string
defaultImage: boolean
isEtf: boolean
isActivelyTrading: boolean
isAdr: boolean
isFund: boolean
}