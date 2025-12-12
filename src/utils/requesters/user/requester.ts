import {
  decodeToken,
  getLocalStorage,
  startLoading,
  stopLoading,
} from "@/utils/functions";
import { request } from "../requester";

export async function editUser(name: string, email: string, password: string) {
  const id = decodeToken(getLocalStorage("infr_token") ?? "")?.id;

  if (id != undefined) {
    const endpoint = `/user/${id}`;

    const response = await request(
      endpoint,
      "PUT",
      JSON.stringify({
        name,
        email,
        password,
      })
    );

    if (response.ok) {
      return { success: true, message: "Usuário editado com sucesso!" };
    } else {
      return { success: false, message: "Falha ao editar usuário" };
    }
  } else {
    return { success: false, message: "Falha ao editar usuário" };
  }
}

const baseUrl = "http://localhost:8080"; // ajuste se necessário

export async function createCall(
  title: string,
  description: string,
  floorId: number,
  files: File[]
) {
  startLoading();

  // 1. Criação da chamada
  const response = await request(
    "/calls",
    "POST",
    JSON.stringify({
      title,
      description,
      dateTime: new Date(),
      userId: decodeToken(getLocalStorage("infr_token") ?? "")?.id,
      floorId,
    }),
    true,
    true
  );

  if (!response.ok) {
    stopLoading();
    return { success: false, message: "Erro ao cadastrar chamada!" };
  }

  const res = await response.json();
  const callId = res.id;

  // 2. Upload de arquivos (agora com callId)
  for (let i = 0; i < files.length; i++) {
    const formData = new FormData();
    formData.append("file", files[i]);
    formData.append("callId", String(callId));

    const uploadResponse = await fetch(baseUrl + "/image/upload", {
      method: "POST",
      body: formData,
      headers: {
        Authorization: `Bearer ${getLocalStorage("infr_token")}`,
      },
    });

    if (!uploadResponse.ok) {
      stopLoading();
      return { success: false, message: "Erro ao salvar imagens!" };
    }
  }

  stopLoading();
  return { success: true, message: "Chamada salva com sucesso!" };
}

export async function listCallByUser(page: number): Promise<{
  success: boolean;
  message: string;
  response: any;
}> {
  const endpoint = `/calls/my_calls?page=${page}&size=10&sort=id,desc`;
  const response = await request(endpoint);
  if (response.ok) {
    const data = await response.json();
    return { success: true, message: "", response: data };
  } else {
    return { success: false, message: "Erro ao listar chamadas", response: [] };
  }
}

export async function getCallById(
  id: number,
  silence: boolean
): Promise<{
  success: boolean;
  message: string;
  response: any;
}> {
  const endpoint = `/calls/details/${id}`;
  const response = await request(endpoint, "GET", undefined, true, silence);
  if (response.ok) {
    const data = await response.json();
    return { success: true, message: "", response: data };
  } else {
    return {
      success: false,
      message: "Erro ao carregar chamada",
      response: null,
    };
  }
}

export async function getImageById(
  id: number,
  silence: boolean
): Promise<{
  success: boolean;
  message: string;
  response: any;
}> {
  const endpoint = `/image/${id}`;
  const response = await request(endpoint, "GET", undefined, true, silence);
  if (response.ok) {
    const data = await response.json();
    return { success: true, message: "", response: data };
  } else {
    return {
      success: false,
      message: "Erro ao carregar imagem",
      response: null,
    };
  }
}

export async function getCommentsByCallId(
  id: number,
  silence: boolean
): Promise<{
  success: boolean;
  message: string;
  response: any;
}> {
  const endpoint = `/comment/call/${id}`;
  const response = await request(endpoint, "GET", undefined, true, silence);
  if (response.ok) {
    const data = await response.json();
    return { success: true, message: "", response: data };
  } else {
    return {
      success: false,
      message: "Erro ao carregar comentários",
      response: null,
    };
  }
}

export async function addViewed(callId: number, silence: boolean) {
  const endpoint = `/comment/call/${callId}/messages/viewed`;
  const response = await request(endpoint, "PUT", undefined, true, silence);
  if (response.ok) {
    return { success: true, message: "Mensagens visualizadas com sucesso!" };
  } else {
    return {
      success: false,
      message: "Erro ao marcar mensagens como visualizadas!",
    };
  }
}