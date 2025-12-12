import { Ibulletin, IcallType, Itoken, IuserCallType } from "./interfaces";
import CryptoJS from "crypto-js";

//Verifica se o usuário está autenticado
export function isAuth(role?: string): boolean {
  const token = getLocalStorage("infr_token");

  if (token == undefined || token == null || token == "") {
    return false;
  }

  const tokenDecode = decodeToken(token);

  if (tokenDecode == null) {
    return false;
  }

  const seconds = new Date().getTime() / 1000;
  const secondsToken = tokenDecode.exp;

  if (secondsToken == undefined || secondsToken == null) {
    return false;
  }

  if (seconds < secondsToken) {
    if (role) {
      if (tokenDecode.role.includes(role)) {
        return true;
      }
      return false;
    }
    return true;
  }

  return false;
}

export function isAuthAdmin(): boolean {
  return isAuth("ROLE_ADMIN");
}

export function isAuthUser(): boolean {
  return isAuth("ROLE_COMMON");
}

//Descriptografa token
export function decodeToken(token: string): Itoken | null {
  if (token == "") {
    return null;
  }

  const parts = token.split(".");
  const payload = parts[1];

  let base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  const data = JSON.parse(Buffer.from(base64, "base64").toString("utf-8"));
  return data;
}

//Exibir ou ocultar o carregamento
export function startLoading() {
  const loading = document.getElementById("infra-loading");
  if (loading != null) {
    loading.style.display = "block";
  }
}

export function stopLoading() {
  const loading = document.getElementById("infra-loading");
  if (loading != null) {
    loading.style.display = "none";
  }
}

//Verifica o formato do email
export function formatterEmail(email: string): boolean {
  const formattEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return formattEmail.test(email);
}

//Verifica o formato da senha
export function formatterPassword(password: string): boolean {
  const formattPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\-])[^\s]{8,}$/;
  return formattPassword.test(password);
}

//Verifica o formato do nome
export function formatterName(name: string): boolean {
  const nameRegex =
    /^[A-ZÀ-Ÿ][a-zà-ÿ]{2,}(?: (?:(da [A-ZÀ-Ÿ][a-zà-ÿ]{2,})|(de [A-ZÀ-Ÿ][a-zà-ÿ]{2,})|[A-ZÀ-Ÿ][a-zà-ÿ]{2,}))+$/;
  return nameRegex.test(name);
}

//Verifica o formato da mensagem
export function formatterMessage(message: string): boolean {
  // Verifica se a string é composta apenas por espaços em branco
  const isOnlyWhitespace = /^\s*$/.test(message);
  return !isOnlyWhitespace;
}

//retorna uma lista de string no formato mes/ano das chamadas
export function getUniqueMonthsAndYears(calls: IcallType[]): string[] {
  const uniqueMonthsAndYears: { [key: string]: boolean } = {};

  calls.forEach((call) => {
    const [year, month] = call.date.split("-");
    const key = `${month}/${year}`;

    uniqueMonthsAndYears[key] = true;
  });

  return Object.keys(uniqueMonthsAndYears);
}

export function getUniqueMonthsAndYearsBulletins(
  bulletins: Ibulletin[]
): string[] {
  const uniqueMonthsAndYears: { [key: string]: boolean } = {};

  bulletins.forEach((bulletin) => {
    const [year, month] = bulletin.date.split("-");
    const key = `${month}/${year}`;

    uniqueMonthsAndYears[key] = true;
  });

  return Object.keys(uniqueMonthsAndYears);
}

//compara se uma data no formato mes/ano é igual a uma no formato ano-mes-dia
export function compareDate(data1: string, data2: string) {
  // Extrair ano e mês das strings
  const [mes1, ano1] = data1.split("/");
  const [ano2, mes2] = data2.split("-");

  // Comparar anos e meses
  return ano1 === ano2 && mes1 === mes2;
}

//Reordena data
export function reorderCalls(calls: IcallType[]) {
  const sortedCalls = [...calls].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  return sortedCalls;
}

//converte data no formato ano-mes-dia para dia/mes
export function formatDate(dateTime: string): string {
  const date = new Date(dateTime);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const formattedDay = day < 10 ? `0${day}` : day;
  const formattedMonth = month < 10 ? `0${month}` : month;
  return `${formattedDay}/${formattedMonth}`;
}

//máscara para data
export function dateMask(value: string): string {
  const cleanedValue = value.replace(/\D/g, '');
  if (cleanedValue.length <= 2) {
    return cleanedValue;
  } else if (cleanedValue.length <= 4) {
    return `${cleanedValue.slice(0, 2)}/${cleanedValue.slice(2)}`;
  } else {
    return `${cleanedValue.slice(0, 2)}/${cleanedValue.slice(2, 4)}/${cleanedValue.slice(4)}`;
  }
}


//converte data no formato ano-mes-dia para "dia de mes" por extenso
export function formatDateString(input: string): string {
  const months: { [key: string]: string } = {
    "01": "janeiro",
    "02": "fevereiro",
    "03": "março",
    "04": "abril",
    "05": "maio",
    "06": "junho",
    "07": "julho",
    "08": "agosto",
    "09": "setembro",
    "10": "outubro",
    "11": "novembro",
    "12": "dezembro",
  };

  const [datePart] = input.split("T");
  const [year, month, day] = datePart.split("-");

  if (months[month] && day && year) {
    const abbreviatedMonth = months[month];
    return `${day} de ${abbreviatedMonth}`;
  } else {
    return "Invalid date format";
  }
}

//retorna o dateTime no formato ano-mes-dia horas:minutos:segundos
export function getDateTime(leftDate?: string, setMinute?: number): string {
  let date = new Date();

  //retorna-rá a data atual q foi recebida como string
  if (leftDate) {
    date = new Date(leftDate);
  }
  //adiciona-rá 1 minuto a mais a data (para a data de expiração de código)
  if (setMinute) {
    date.setMinutes(date.getMinutes() + setMinute);
  }

  let formattedDate = `${date.getFullYear()}-${(
    "0" +
    (date.getMonth() + 1)
  ).slice(-2)}-${("0" + date.getDate()).slice(-2)} ${(
    "0" + date.getHours()
  ).slice(-2)}:${("0" + date.getMinutes()).slice(-2)}:${(
    "0" + date.getSeconds()
  ).slice(-2)}`;
  return formattedDate;
}

//retorna a data no formato ano-mes-dia
export function getDate(leftDate?: string): string {
  let date = new Date();
  if (leftDate) {
    date = new Date(leftDate);
  }

  let formattedDate = `${date.getFullYear()}-${(
    "0" +
    (date.getMonth() + 1)
  ).slice(-2)}-${("0" + date.getDate()).slice(-2)}`;
  return formattedDate;
}

//retirar os acentos de uma string
export function normalize(str: string) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

//Coloca ... no meio das frases se passar de uma quantidade de caracteres
export function truncateMiddle(text: string, maxLength: number) {
  if (text.length <= maxLength) {
    return text;
  }

  const startLength = Math.floor((maxLength - 3) / 2);
  const endLength = Math.ceil((maxLength - 3) / 2);

  const truncatedText = `${text.slice(0, startLength)}...${text.slice(
    -endLength
  )}`;

  return truncatedText;
}

//Retorna o length de um file formatado
export function formatFileSize(sizeInBytes: number): string {
  const kilobyte = 1024;
  const megabyte = kilobyte * 1024;
  const gigabyte = megabyte * 1024;

  if (sizeInBytes < kilobyte) {
    return sizeInBytes + " B";
  } else if (sizeInBytes < megabyte) {
    return (sizeInBytes / kilobyte).toFixed(2) + " KB";
  } else if (sizeInBytes < gigabyte) {
    return (sizeInBytes / megabyte).toFixed(2) + " MB";
  } else {
    return (sizeInBytes / gigabyte).toFixed(2) + " GB";
  }
}

//Gerar um número aleatório de 8 caracters
export function generateRandomNumber(): string {
  const numbers = "0123456789";
  const codeLength = 8;
  let code = "";

  for (let i = 0; i < codeLength; i++) {
    const randomIndex = Math.floor(Math.random() * numbers.length);
    code += numbers.charAt(randomIndex);
  }

  return code;
}

//Gerar uma string aleatoria
export function generateRandomString(length: number) {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+";
  let randomString = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    randomString += characters.charAt(randomIndex);
  }

  return randomString;
}

//Criptografar e descriptografar textos
const secret =
  "55fghti4m645im6t/dfh-&7555irmg0#456gf/gh$y5rgHtRY%Lfk$g6BTS_4npGKj45%DHHkpS83$5Nr";
export function encrypt(text: string): string {
  return CryptoJS.AES.encrypt(text, secret).toString();
}
export function decrypt(text: string): string {
  return CryptoJS.AES.decrypt(text, secret).toString(CryptoJS.enc.Utf8);
}

// Define um item no localStorage com expiração e criptografia
export function setLocalStorage(key: string, value: string) {
  const expirationDays = 15;
  const expirationMs = expirationDays * 24 * 60 * 60 * 1000; // Converter dias em milissegundos
  const expirationTime = new Date().getTime() + expirationMs;

  // Criptografar o valor
  const encryptedValue = encrypt(JSON.stringify(value));

  const item = { value: encryptedValue, expiration: expirationTime };
  localStorage.setItem(key, JSON.stringify(item));
}

export function getLocalStorage(key: string): string | null {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) {
    return null; // Item não existe
  }
  const item = JSON.parse(itemStr);
  const now = new Date().getTime();
  if (now > item.expiration) {
    localStorage.removeItem(key); // Remover o item se estiver expirado
    return null; // Item expirado
  }

  return JSON.parse(decrypt(item.value)); // Retorna o valor descriptografado
}

export function formatDataBulletins(list: {
  content: Ibulletin[];
}): Ibulletin[] {
  return list.content.map((bulletin: any) => {
    return {
      id: bulletin.id,
      date: getDate(bulletin.dateTime),
      description: bulletin.message,
      title: bulletin.title,
    };
  });
}
