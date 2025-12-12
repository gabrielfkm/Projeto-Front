export interface Ilogin {
  auth: boolean;
  token?: string;
}

export interface Itoken {
  id: number;
  iss: string;
  sub: string; //email
  exp: number; //expiração em segundos
  name: string;
  role: string;
}

/* antigo */

export enum AlertType {
  success,
  warning,
  error,
}

export interface IuserType {
  id: number;
  name: string;
  email: string;
}

export interface Icomment {
  id: number;
  userId: number;
  call_id: number;
  dateTime: string;
  message: string;
  viewed: boolean;
}

export interface IcallType {
  id: number;
  images: string[];
  title: string;
  description: string;
  user: IuserType;
  date: string;
  category: string | null;
  priority: string | null;
  status: string;
  team: string | null;
  addressBlock: string;
  addressFloor: string;
  comments: Icomment[];
}

export interface IcallImage {
  id: number;
  path: string;
  fileName: string;
  callId: number;
}

export interface IadminCallType {
  id: number;
  userName: string;
  title: string;
  description: string;
  dateTime: string;

  //ainda não tem
  callImages: IcallImage | null;
  callStatus: string | null;
  category: string | null;
  priority: string | null;
  team: string | null;
}

export interface IuserCallType {
  id: number;
  callImages: IcallImage | null;
  title: string;
  description: string;
  dateTime: string;
  callStatus: {id: number, callStatusName: string} | null;
  active: boolean;
  justification?: string | null;
  numberUnseenComments?: number;
}

export interface IcallDetailsType {
  callId: number;
  userID: number;
  imagesID: number[] | null;
  title: string;
  description: string;
  dateTime: string;
  active: boolean;
  justification?: string | null;
  floor: { id: number; name: string };
  commentsID: number[];
}

export interface IfilterCall {
  initDateTime?: string;
  endDateTime?: string;
  teamIdList?: number[];
  categoryIdList?: number[];
  callStatusIdList?: number[];
  floorIdList?: number[];
  callPriorityList?: string[];
  active?: boolean;
  userIdList?: string[];
  classified?: boolean;
}

export interface Iclassification {
  name: string;
  id: number;
}

export interface Ibulletin {
  id: number;
  date: string;
  title: string;
  description: string;
}

export interface IeditBulletin {
  id: number;
  title: string;
  description: string;
}

export interface Ifloor {
  id: number;
  name: string;
}

export interface Iblock {
  id: number;
  name: string;
  floors: Ifloor[];
}

export interface Ifilter {
  priority: string[];
  status: Iclassification[];
  category: Iclassification[];
  team: Iclassification[];
  block: Iblock[];
}
