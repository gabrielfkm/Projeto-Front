import {
  decodeToken,
  getLocalStorage,
  startLoading,
  stopLoading,
} from "@/utils/functions";
import { Iblock, Ibulletin, Ilogin } from "@/utils/interfaces";
import axios from "axios";

const baseUrl = "http://localhost:8080";

export async function request(
  endpoint: string,
  method = "GET",
  body?: BodyInit,
  auth = true,
  silence = false
): Promise<Response> {
  try {
    if (!silence) startLoading();

    if (auth) {
      const token = getLocalStorage("infr_token");

      const response = await fetch(baseUrl + endpoint, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: body,
      });
      if (!silence) stopLoading();
      return response;
    } else {
      const response = await fetch(baseUrl + endpoint, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: body,
      });
      if (!silence) stopLoading();
      return response;
    }
  } catch (e) {
    if (!silence) stopLoading();
    const res = new Response(null, {
      status: 400,
      statusText: "Bad Request",
    });
    return res;
  }
}

export async function requestUpload(
  endpoint: string,
  file: File,
  silence = false
): Promise<string | null> {
  try {
    if (!silence) startLoading();

    const token = getLocalStorage("infr_token");

    const formData = new FormData();
    formData.append("file", file);

    let { data } = await axios.post(baseUrl + "/image/upload", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!silence) stopLoading();
    return data;
  } catch (e) {
    if (!silence) stopLoading();
    return null;
  }
}

export async function login(email: string, password: string): Promise<Ilogin> {
  try {
    const endpoint = "/login";
    const response = await request(
      endpoint,
      "POST",
      JSON.stringify({
        email,
        password,
      }),
      false
    );
    const data = await response.json();
    return { auth: true, token: data.token };
  } catch (error) {
    stopLoading();
    return { auth: false };
  }
}

export async function createComment(
  callId: number,
  message: string
): Promise<{ success: boolean; message: string; response: any }> {
  const personId = decodeToken(getLocalStorage("infr_token") ?? "")?.id;
  const viewed = decodeToken(
    getLocalStorage("infr_token") ?? ""
  )?.role.includes("ROLE_ADMIN")
    ? false
    : true;

  const endpoint = "/comment";
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({
      userId: personId,
      call_id: callId,
      dateTime: new Date(),
      viewed,
      message,
    })
  );

  if (response.ok) {
    const data = await response.json();
    return {
      success: true,
      response: data,
      message: "Mensagem salva com sucesso!",
    };
  } else {
    return {
      success: false,
      response: null,
      message: "Erro ao enviar mensagem!",
    };
  }
}

export async function createUser(
  name: string,
  email: string,
  password: string
): Promise<{ success: boolean; message: string }> {
  const endpoint = "/user";
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({
      name,
      email,
      password,
    }),
    false
  );

  if (response.ok) {
    return { success: true, message: "" };
  } else {
    const data = await response.json();
    if (data.details.includes("Email")) {
      return { success: false, message: "Email já cadastrado no sistema!" };
    } else {
      return { success: false, message: "Erro ao cadastrar usuário!" };
    }
  }
}

export async function deleteUser() {
  const id = decodeToken(getLocalStorage("infr_token") ?? "")?.id;

  if (id != undefined) {
    const endpoint = `/user/${id}`;
    const response = await request(endpoint, "DELETE");

    if (response.ok) {
      return { success: true, message: "Usuário deletado com sucesso!" };
    } else {
      return { success: false, message: "Erro ao deletar conta!" };
    }
  } else {
    return { success: false, message: "Erro ao deletar conta!" };
  }
}

export async function listBulletins(page: number): Promise<any> {
  const endpoint = `/bulletins?page=${page}&size=10`;
  const response = await request(endpoint);

  if(response.ok){
    const data = await response.json();
    return data;
  }else{
    return {content: [], totalPages: 0};
  }
}

export async function forgotPasswordSendEmail(email: string) {
  const endpoint = "/login/forgotpasswordrequest";
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({ email }),
    false
  );
  if (response.ok) {
    return { success: true, message: "Código enviado com sucesso!" };
  } else {
    stopLoading();
    return {
      success: false,
      message: "Erro ao enviar código! Verifique se o email foi cadastrado",
    };
  }
}

export async function forgotPasswordCheckCode(email: string, code: string) {
  const endpoint = "/login/validatepasswordresettoken";
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({
      email,
      token: code,
    }),
    false
  );
  if (response.ok) {
    return { success: true, message: "Código válido." };
  } else {
    stopLoading();
    return { success: false, message: "Código inválido." };
  }
}

export async function forgotPassword(
  email: string,
  password: string,
  code: string
) {
  const endpoint = "/login/forgotpasswordnew";
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({
      email,
      newPassword: password,
      token: code,
    }),
    false
  );
  if (response.ok) {
    return {
      success: true,
      message: "Senha recuperada com sucesso!",
    };
  } else {
    stopLoading();
    return {
      success: false,
      message: "Erro ao recuperar senha!",
    };
  }
}

export async function listBlockAndFloors(silence?: boolean): Promise<Iblock[]> {
  try{
    const endpoint = "/floor";
    const response = await request(endpoint, "GET", undefined, true, silence);
    const data = await response.json();
    const floors = data.content;
  
    const blocksMap: { [key: string]: Iblock } = {};
  
    for (let i = 0; i < floors.length; i++) {
      const floor = floors[i];
      const blockId = floor.building.id;
      const blockName = floor.building.name;
  
      if (!blocksMap[blockId]) {
        blocksMap[blockId] = {
          id: blockId,
          name: blockName,
          floors: [],
        };
      }
  
      blocksMap[blockId].floors.push({
        id: floor.id,
        name: floor.name,
      });
    }
  
    // Converter o objeto blocksMap para um array de Iblock
    const blocksAndFloors: Iblock[] = Object.values(blocksMap);
  
    return blocksAndFloors;
  }catch(error){
    return [];
  }
}

export async function getFloorById(
  floorId: number,
  silence: boolean
): Promise<any> {
  const endpoint = `/floor/${floorId}`;
  const response = await request(endpoint, "GET", undefined, true, silence);
  if (response.ok) {
    const data = await response.json();
    return { success: true, response: data };
  } else {
    return { success: false, message: "Erro ao carregar bloco e andar!" };
  }
}

export async function getUserById(
  userId: number,
  silence: boolean
): Promise<any> {
  const endpoint = `/user/${userId}`;
  const response = await request(endpoint, "GET", undefined, true, silence);
  if (response.ok) {
    const data = await response.json();
    return { success: true, response: data };
  } else {
    return { success: false, message: "Erro ao carregar usuário!" };
  }
}
