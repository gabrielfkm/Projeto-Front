import {
  IcallType,
  Iclassification,
  Ifilter,
  IfilterCall,
  IuserCallType,
} from "@/utils/interfaces";
import { listBlockAndFloors, request } from "../requester";
import { decodeToken, getLocalStorage, stopLoading } from "@/utils/functions";

export async function listFilterOptions(): Promise<{
  success: boolean;
  filters: Ifilter;
}> {
  try {
    const endpointCategory = "/category";
    const responseCategory = await request(
      endpointCategory,
      "GET",
      undefined,
      true,
      true
    );
    const categories = await responseCategory.json();
    const listCategories: Iclassification[] = categories.map(
      (category: { name: string; id: number }) => {
        return { name: category.name, id: category.id };
      }
    );

    const endpointTeams = "/teams";
    const responseTeams = await request(
      endpointTeams,
      "GET",
      undefined,
      true,
      true
    );
    const teams = await responseTeams.json();
    const listTeams: Iclassification[] = teams.content.map(
      (team: { name: string; id: number }) => {
        return { name: team.name, id: team.id };
      }
    );

    const endpointStatus = "/call_status";
    const responseStatus = await request(
      endpointStatus,
      "GET",
      undefined,
      true,
      true
    );
    const status = await responseStatus.json();
    const listStatus: Iclassification[] = status.map(
      (status: { callStatusName: string; id: number }) => {
        return { name: status.callStatusName, id: status.id };
      }
    );

    const blocks = await listBlockAndFloors(true);

    return {
      success: true,
      filters: {
        priority: ["Urgente", "Pouco urgente", "Não urgente"],
        status: listStatus,
        category: listCategories,
        team: listTeams,
        block: blocks,
      },
    };
  } catch (error) {
    return {
      success: false,
      filters: {
        priority: [],
        status: [],
        category: [],
        team: [],
        block: [],
      },
    };
  }
}

export async function editAdmin(name: string, email: string, password: string) {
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

export async function listCall(
  page: number,
  filter: IfilterCall
): Promise<{
  success: boolean;
  response: any;
}> {
  const endpoint = `/calls/search_by_filter?page=${page}&size=10&sort=id,desc`;
  const response = await request(endpoint, "POST", JSON.stringify(filter));
  if (response.ok) {
    const data = await response.json();
    return { success: true, response: data };
  } else {
    return { success: false, response: [] };
  }
}

export async function disableCall(
  callId: number,
  justification: string
): Promise<{ success: boolean; message: string }> {
  const endpoint = `/calls/deactivate/${callId}`;
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({
      justification,
    })
  );

  if (response.ok) {
    return { success: true, message: "Chamada deletada com sucesso!" };
  } else {
    return { success: false, message: "Erro ao deletar chamada!" };
  }
}

export async function activeCall(callId: number): Promise<{ success: boolean; message: string }> {
  const endpoint = `/calls/active/${callId}`;
  const response = await request(
    endpoint,
    "POST"
  );

  if (response.ok) {
    return { success: true, message: "Chamada reaberta com sucesso!" };
  } else {
    return { success: false, message: "Erro ao reabrir chamada!" };
  }
}

export async function addClassification(
  callId: number,
  priorityString: string,
  callStatusId: number,
  categoryId: number,
  teamId: number
) {
  let priority = "";
  if (priorityString == "Urgente") {
    priority = "Urgent";
  } else if (priorityString == "Pouco urgente") {
    priority = "Medium";
  } else {
    priority = "No";
  }

  const endpoint = `/calls/${callId}`;
  const response = await request(
    endpoint,
    "PUT",
    JSON.stringify({
      callId,
      priority,
      callStatusId,
      categoryId,
      teamId,
    })
  );

  if (response.ok) {
    return { success: true, message: "Classificação salva com sucesso!" };
  } else {
    return { success: false, message: "Erro ao salvar classificação!" };
  }
}

export async function addCategory(category: string): Promise<any> {
  const endpoint = "/category";
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({
      name: category,
    })
  );
  if (response.ok) {
    return response.json();
  }
  return { id: undefined };
}

export async function addTeam(team: string): Promise<any> {
  const endpoint = "/teams";
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({
      name: team,
    })
  );
  if (response.ok) {
    return response.json();
  }
  return { id: undefined };
}

export async function createBulletin(title: string, description: string) {
  const endpoint = `/bulletins`;
  const response = await request(
    endpoint,
    "POST",
    JSON.stringify({
      title,
      message: description,
    })
  );

  if (response.ok) {
    return { success: true, message: "Boletim salvo com sucesso!" };
  } else {
    stopLoading();
    return { success: false, message: "Erro ao salvar boletim" };
  }
}

export async function editBulletin(
  title: string,
  description: string,
  bulletinId: number
) {
  const endpoint = `/bulletins/${bulletinId}`;
  const response = await request(
    endpoint,
    "PUT",
    JSON.stringify({
      title,
      message: description,
    })
  );

  if (response.ok) {
    return { success: true, message: "Boletim editado com sucesso!" };
  } else {
    stopLoading();
    return { success: false, message: "Erro ao editar boletim" };
  }
}

export async function deleteBulletin(bulletinId: number) {
  const endpoint = `/bulletins/${bulletinId}`;
  const response = await request(endpoint, "DELETE");

  if (response.ok) {
    return { success: true, message: "Boletim deletado com sucesso!" };
  } else {
    stopLoading();
    return { success: false, message: "Erro ao deletar boletim" };
  }
}

export async function downloadCsv(filter: IfilterCall): Promise<{
  success: boolean;
  response: any;
}> {
  const endpoint = `/calls/csv_file`;
  const response = await request(endpoint, "POST", JSON.stringify(filter));
  if (response.ok) {
    return { success: true, response: response };
  } else {
    return { success: false, response: [] };
  }
}