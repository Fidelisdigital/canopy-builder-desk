import { request } from "./canopyApi";
import type { CanopyRecord, WalletAccount, WalletBalance } from "../types/canopy";

export interface WalletAccountsAndFee {
  accounts: WalletAccount[];
  sendFee: string | null;
}

export async function fetchWalletAccountsAndFee(): Promise<WalletAccountsAndFee> {
  const [accountsResponse, feeResponse] = await Promise.all([
    request("/wallet/accounts"),
    request("/wallet/fee-params", { method: "POST", body: "{}" }),
  ]);

  const rawAccounts = accountsResponse.data;
  let records: WalletAccount[] = [];

  if (Array.isArray(rawAccounts)) {
    records = rawAccounts;
  } else if (Array.isArray(rawAccounts?.nicknames)) {
    records = rawAccounts.nicknames;
  } else if (Array.isArray(rawAccounts?.accounts)) {
    records = rawAccounts.accounts;
  } else if (Array.isArray(rawAccounts?.results)) {
    records = rawAccounts.results;
  } else if (rawAccounts && typeof rawAccounts === "object") {
    records = Object.entries(rawAccounts).map(([address, account]) => {
      const accountRecord: CanopyRecord =
        account !== null &&
        typeof account === "object" &&
        !Array.isArray(account)
          ? account as CanopyRecord
          : {};

      const nickname = accountRecord.nickname ?? accountRecord.Nickname;

      return {
        ...accountRecord,
        address:
          typeof accountRecord.address === "string"
            ? accountRecord.address
            : address,
        nickname: typeof nickname === "string" ? nickname : "",
      };
    });
  }

  const accounts = records
    .map((item: WalletAccount) =>
      typeof item === "string" ? { nickname: item } : item
    )
    .filter((item: WalletAccount) =>
      String(item?.nickname ?? item?.Nickname ?? "").trim()
    );

  const feeData = feeResponse.data;
  const sendFee =
    feeData?.sendFee ??
    feeData?.SendFee ??
    feeData?.params?.sendFee ??
    feeData?.params?.SendFee ??
    feeData?.feeParams?.sendFee;

  return {
    accounts,
    sendFee: sendFee === undefined || sendFee === null ? null : String(sendFee),
  };
}

export async function fetchWalletBalance(
  address: string
): Promise<WalletBalance | null> {
  const response = await request("/wallet/balance", {
    method: "POST",
    body: JSON.stringify({ address }),
  });

  return response.data ? response.data as WalletBalance : null;
}
