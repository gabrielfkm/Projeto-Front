import BottomBar from "@/components/general/bottomBar/bottomBar";
import NavBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import {
  downloadCsv,
  listCall,
  listFilterOptions,
} from "../../utils/requesters/admin/requester";
import styles from "@/styles/admin/adminHome.module.scss";
import {
  faCircleExclamation,
  faFileCsv,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import FilterModal from "@/components/modals/modal/modal";
import {
  AlertType,
  IadminCallType,
  Iblock,
  Iclassification,
  IfilterCall,
  Ifloor,
} from "@/utils/interfaces";
import { getDate, isAuthAdmin, setLocalStorage } from "@/utils/functions";
import Alert from "@/components/alert/alert";
import Pagination from "@/components/pagination/pagination";
import Call from "@/components/call/call";
import Select from "@/components/forms/select/select";
import DatePicker from "@/components/forms/datePicker/datePicker";
import RoundButton from "@/components/buttons/roundButton/roundButton";

export default function Home() {
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [quantityPage, setQuantityPage] = useState(1);

  const [data, setData] = useState<IadminCallType[]>([]);
  const [initialPage, setInitialPage] = useState(true);

  const [filterModalShow, setFilterModalShow] = useState(false);
  const initialValue = {
    active: true,
  };
  const [filterBody, setFilterBody] = useState<IfilterCall>(initialValue);
  const [statusSelected, setStatusSelected] = useState<Iclassification>();
  const [categorySelected, setCategorySelected] = useState<Iclassification>();
  const [teamSelected, setTeamSelected] = useState<Iclassification>();
  const [prioritySelected, setprioritySelected] = useState<string>("");
  const [blockSelected, setBlockSelected] = useState("");
  const [blockSelectedIndex, setBlockSelectedIndex] = useState(0);
  const [floorSelected, setFloorSelected] = useState("");
  const [beginDateSelected, setBeginDateSelected] = useState("");
  const [endDateSelected, setEndDateSelected] = useState("");

  const [statusList, setStatusList] = useState<Iclassification[]>([]);
  const [priorityList, setPriorityList] = useState<string[]>([]);
  const [categoryList, setCategoryList] = useState<Iclassification[]>([]);
  const [teamList, setTeamList] = useState<Iclassification[]>([]);
  const [blocksList, setBlocksList] = useState<Iblock[]>([]);
  const [floorsList, setFloorsList] = useState<Ifloor[]>([]);

  const [alertError, setAlertError] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  useEffect(() => {
    if (isAuthAdmin()) {
      //Está autenticado
      let pageStorage = localStorage.getItem("infr_initialPage");

      if (pageStorage) {
        setInitialPage(pageStorage == "true");
      } else {
        localStorage.setItem("infr_initialPage", "true");
      }

      loadData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      router.push("/login");
    }
  }, [page, initialPage, filterBody]);

  const loadData = async () => {
    await listCall(page - 1, {
      ...filterBody,
      classified: !initialPage,
      callStatusIdList: initialPage == false ? [1, 2] : [],
    }).then((data) => {
      if (data.success) {
        let resultNotCompleted: IadminCallType[] = data.response.content.map(
          (call: any) => {
            return InterfaceCallData(call);
          }
        );
        setData(resultNotCompleted);
      } else {
        setAlertError(true);
        setAlertMessage("Erro ao carregar chamadas!");
      }
    });
    await listFilterOptions().then((res) => {
      if (res.success) {
        setPriorityList(res.filters.priority);
        setStatusList(res.filters.status);
        setCategoryList(res.filters.category);
        setTeamList(res.filters.team);
        setBlocksList(res.filters.block);
      }
    });
  };

  const onClickCall = (callId: number) => {
    setLocalStorage("infr-call-selected", `${callId}`);
    router.push("/admin/callDetails");
  };

  const openFilters = () => {
    setFilterModalShow(true);
  };
  const closeFilters = () => {
    setFilterModalShow(false);
  };

  const applyFilter = () => {
    closeFilters();
  };
  const cleanFilter = () => {
    setFilterBody(initialValue);
    setprioritySelected("");
    setStatusSelected(undefined);
    setCategorySelected(undefined);
    setTeamSelected(undefined);
    setFloorSelected("");
    setBlockSelected("");
    setBlockSelectedIndex(0);
    setBeginDateSelected("");
    setEndDateSelected("");
  };

  const onUpdate = () => {
    loadData();
  };

  const onDownloadCsv = async () => {
    if(data.length > 0){
      await downloadCsv({
        ...filterBody,
        classified: !initialPage,
        callStatusIdList: initialPage == false ? [1, 2] : [],
      }).then(async (res) => {
        if (res.success) {
          try {
            // Extrair o conteúdo do CSV como texto
            const csvContent = await res.response.text();
  
            // Crie um Blob a partir do conteúdo do CSV
            const blob = new Blob([csvContent], {
              type: "text/csv;charset=utf-8;",
            });
  
            // Crie um link temporário para download
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute(
              "download",
              `infrareport-chamadas-${getDate()}.csv`
            );
  
            // Adiciona o link ao DOM e clica nele para iniciar o download
            document.body.appendChild(link);
            link.click();
  
            // Remova o link do DOM
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
          } catch (error) {
            setAlertError(true);
            setAlertMessage("Erro ao baixar arquivo de planilha");
          }
        } else {
          setAlertError(true);
          setAlertMessage("Erro ao baixar arquivo de planilha");
        }
      });
    }else{
      setAlertError(true);
      setAlertMessage("Sem chamadas para exportar aqui")
    }
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Início</title>
      </Head>
      <div className={styles.homeContainer}>
        <FilterModal
          isShow={filterModalShow}
          closeFilter={closeFilters}
          title="Aplicar filtro"
          subtitle="Selecione as opções que deseja aplicar"
          body={[
            <div className={styles.dates} key={0}>
              <DatePicker
                selectedDate={beginDateSelected}
                placeholder="Data inicial"
                onchange={(value) => {
                  setBeginDateSelected(value);
                  setEndDateSelected("");
                  setFilterBody({
                    ...filterBody,
                    initDateTime: new Date(
                      value.split("/").reverse().join("-") + "T12:00:00"
                    ).toISOString(),
                  });
                }}
                maxDate={new Date()}
              />
              <div className={styles.divider}></div>
              <DatePicker
                selectedDate={endDateSelected}
                placeholder="Data final"
                disble={beginDateSelected == ""}
                onchange={(value) => {
                  setEndDateSelected(value);
                  setFilterBody({
                    ...filterBody,
                    endDateTime: new Date(
                      value.split("/").reverse().join("-") + "T12:00:00"
                    ).toISOString(),
                  });
                }}
                minDate={
                  beginDateSelected !== ""
                    ? new Date(
                        new Date(
                          beginDateSelected.split("/").reverse().join("-") +
                            "T12:00:00"
                        ).setDate(
                          new Date(
                            beginDateSelected.split("/").reverse().join("-") +
                              "T12:00:00"
                          ).getDate() + 1
                        )
                      )
                    : new Date(new Date().setDate(new Date().getDate() + 1))
                }
              />
            </div>,
            <Select
              key={1}
              defaltText="Ordem de prioridade"
              isValid={true}
              values={priorityList}
              selectedValue={prioritySelected}
              onChange={(value) => {
                const priority =
                  value == "Urgente"
                    ? "Urgent"
                    : value == "Pouco urgente"
                    ? "Medium"
                    : "No";
                setFilterBody({
                  ...filterBody,
                  callPriorityList: [priority],
                });
                setprioritySelected(value);
              }}
            />,
            <Select
              key={2}
              defaltText="Status"
              isValid={true}
              values={statusList.map((item) => item.name)}
              selectedValue={
                statusSelected != undefined ? statusSelected.name : ""
              }
              onChange={(value) => {
                const selectedStatus = statusList.find(
                  (item) => item.name === value
                );

                if (selectedStatus) {
                  setStatusSelected(selectedStatus);
                  setFilterBody({
                    ...filterBody,
                    callStatusIdList: [selectedStatus.id],
                  });
                }
              }}
            />,
            <Select
              key={3}
              defaltText="Categoria de serviço"
              isValid={true}
              values={categoryList.map((item) => item.name)}
              selectedValue={
                categorySelected != undefined ? categorySelected.name : ""
              }
              onChange={(value) => {
                const selectedCategory = categoryList.find(
                  (item) => item.name === value
                );

                if (selectedCategory) {
                  setCategorySelected(selectedCategory);
                  setFilterBody({
                    ...filterBody,
                    categoryIdList: [selectedCategory.id],
                  });
                }
              }}
            />,
            <Select
              key={4}
              defaltText="Equipe responsável"
              isValid={true}
              values={teamList.map((item) => item.name)}
              selectedValue={teamSelected != undefined ? teamSelected.name : ""}
              onChange={(value) => {
                const selectedTeam = teamList.find(
                  (item) => item.name === value
                );

                if (selectedTeam) {
                  setTeamSelected(selectedTeam);
                  setFilterBody({
                    ...filterBody,
                    teamIdList: [selectedTeam.id],
                  });
                }
              }}
            />,
            <Select
              key={5}
              defaltText="Bloco"
              isValid={true}
              values={blocksList.map((block) => block.name)}
              selectedValue={blockSelected}
              onChange={(value) => {
                setBlockSelected(value);

                let selectedBlock = blocksList.find(
                  (block) => block.name === value
                );
                setFloorsList(selectedBlock?.floors ?? blocksList[0].floors);

                let selectedBlockIndex = blocksList.findIndex(
                  (block) => block.name === value
                );
                setBlockSelectedIndex(selectedBlockIndex);

                //Resetar andar
                setFloorSelected("");
              }}
            />,
            <Select
              key={6}
              disable={floorsList.length == 0}
              defaltText="Andar"
              isValid={true}
              values={floorsList.map((floor) => floor.name)}
              selectedValue={floorSelected}
              onChange={(value) => {
                let selectedFloor = blocksList[blockSelectedIndex].floors.find(
                  (floor) => floor.name === value
                );
                if (selectedFloor) {
                  setFloorSelected(value);
                  setFilterBody({
                    ...filterBody,
                    floorIdList: [selectedFloor.id],
                  });
                }
              }}
            />,
          ]}
          buttonText1="Aplicar filtro"
          buttonAction1={applyFilter}
          buttonText2="Limpar filtro"
          buttonAction2={cleanFilter}
        />
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
        />
        <RoundButton icon={faFileCsv} onClick={onDownloadCsv} />
        <NavBar />
        <SideBar originPage={null} />
        <BottomBar />
        <div>
          <div className={styles.listCalls}>
            <div className={styles.searchNavFilter}>
              <div className={styles.groupButtons}>
                <button
                  onClick={() => {
                    setInitialPage(true);
                    localStorage.setItem("infr_initialPage", "true");
                  }}
                  className={`${!initialPage && styles.buttonActive}`}
                >
                  Novo
                </button>
                <button
                  onClick={() => {
                    setInitialPage(false);
                    localStorage.setItem("infr_initialPage", "false");
                  }}
                  className={`${initialPage && styles.buttonActive} ${
                    styles.buttonClassification
                  }`}
                >
                  Classificadas
                </button>
              </div>
              <div className={styles.searchAndFilter}>
                <div
                  onClick={openFilters}
                  className={`${styles.filter} ${
                    initialPage && styles.filterOcult
                  }`}
                >
                  <FontAwesomeIcon icon={faSliders} />
                </div>
              </div>
            </div>
            <div className={styles.calls}>
              {data.length > 0 ? (
                data.map((e, index) => {
                  return (
                    <Call
                      onClick={() => {
                        onClickCall(e.id);
                      }}
                      onUpdate={onUpdate}
                      key={index}
                      id={e.id}
                      images={e.callImages}
                      title={e.title}
                      description={e.description}
                      date={e.dateTime}
                      status={e.callStatus}
                      category={e.category}
                      priority={e.priority}
                      team={e.team}
                      userName={e.userName}
                      active={false}
                    />
                  );
                })
              ) : (
                <div className={styles.filterNoHasResult}>
                  <FontAwesomeIcon icon={faCircleExclamation} />
                  <p>
                    {initialPage
                      ? "Nenhuma nova chamada encontrada"
                      : "Nenhuma chamada classificada encontrada"}
                  </p>
                </div>
              )}
            </div>
            <Pagination
              isFloatButton={true}
              page={page}
              quantity={quantityPage}
              onChange={(value) => {
                setPage(value);
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export function InterfaceCallData(data: any): IadminCallType {
  return {
    id: data.id,
    userName: data.userName,
    callImages: data.firstImageUrl,
    title: data.title,
    description: data.description,
    dateTime: data.dateTime,
    callStatus: data.status,
    category: data.category,
    priority: data.priority,
    team: data.teamResponsible,
  };
}
