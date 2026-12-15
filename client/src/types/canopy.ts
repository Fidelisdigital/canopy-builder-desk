export type CanopyScalar = string | number | boolean | null;

export interface CanopyRecord {
  [key: string]: CanopyScalar | CanopyRecord | CanopyRecord[] | string[] | undefined;

  height?: number | string;
  hash?: string;
  txHash?: string;
  transactionHash?: string;
  messageType?: string;
  type?: string;
  committed?: boolean;
  index?: number;
  error?: string;
  reason?: string;
  message?: string;
  nickname?: string;
  Nickname?: string;
  address?: string;
  Address?: string;
  amount?: number | string;
  totalAmount?: number | string;
  vestedAmount?: number | string;
  lockedAmount?: number | string;
  nonce?: number | string;
  sendFee?: number | string;
  SendFee?: number | string;
  path?: string;
  reachable?: boolean;
  status?: string;
  httpStatus?: number;
  responseTimeMs?: number;
  name?: string;
  verified?: boolean;
  processCount?: number;
  logReadable?: boolean;
  checkedAt?: string;
  eventType?: string;
  reference?: string;
  msg?: string | CanopyRecord;
  blockHeader?: CanopyRecord;
  header?: CanopyRecord;
  transactions?: CanopyRecord[];
  events?: CanopyRecord[];
  results?: CanopyRecord[];
  nicknames?: CanopyRecord[];
  accounts?: CanopyRecord[];
  checks?: CanopyRecord[];
  evidence?: CanopyRecord[];
  params?: CanopyRecord;
  feeParams?: CanopyRecord;
  txHashes?: string[];
  totalTxs?: number;
  time?: string;
  proposerAddress?: string;
  lastBlockHash?: string;
  stateRoot?: string;
  transactionRoot?: string;
  networkID?: string;
}

export interface CanopyBlock extends CanopyRecord {
  blockHeader?: CanopyRecord;
  header?: CanopyRecord;
  transactions?: CanopyTransaction[];
  events?: CanopyEvent[];
}

export interface CanopyTransaction extends CanopyRecord {
  txHash?: string;
  hash?: string;
  messageType?: string;
  committed?: boolean;
  index?: number;
}

export interface CanopyEvent extends CanopyRecord {
  eventType?: string;
  reference?: string;
}

export interface WalletAccount extends CanopyRecord {
  nickname?: string;
  Nickname?: string;
  address?: string;
  Address?: string;
}

export interface WalletBalance extends CanopyRecord {
  amount?: number | string;
  totalAmount?: number | string;
  vestedAmount?: number | string;
  lockedAmount?: number | string;
  nonce?: number | string;
}

export interface PluginDiagnostics extends CanopyRecord {
  reachable?: boolean;
  configuredUrl?: string;
  checks?: CanopyRecord[];
  evidence?: CanopyRecord[];
}

export interface ApiResponse {
  ok: boolean;
  status?: number;
  elapsedMs?: number;
  data?: CanopyRecord;
  error?: string;
  details?: CanopyRecord;
}
