import Alert from "@/components/alert/alert";
import SearchInput from "@/components/forms/searchInput/searchInput";
import BottomBar from "@/components/general/bottomBar/bottomBar";
import NabBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import styles from "@/styles/admin/completed.module.scss";
import {
  compareDate,
  getDate,
  getUniqueMonthsAndYears,
  isAuthAdmin,
  setLocalStorage,
} from "@/utils/functions";
import { AlertType, IadminCallType, IcallType } from "@/utils/interfaces";
import { downloadCsv, listCall } from "@/utils/requesters/admin/requester";
import {
  faChevronDown,
  faCircleExclamation,
  faFileCsv,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { InterfaceCallData } from ".";
import Call from "@/components/call/call";
import Pagination from "@/components/pagination/pagination";
import RoundButton from "@/components/buttons/roundButton/roundButton";

export default function Completed() {
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [quantityPage, setQuantityPage] = useState(1);

  const [data, setData] = useState<IadminCallType[]>([]);

  const [alertError, setAlertError] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  useEffect(() => {
    if (isAuthAdmin()) {
      //Está autenticado
      loadData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      router.push("/login");
    }
  }, [page]);

  const loadData = async () => {
    await listCall(page - 1, {
      classified: true,
      callStatusIdList: [3],
    }).then((data) => {
      if (data.success) {
        let resultCompleted: IadminCallType[] = data.response.content.map(
          (call: any) => {
            return InterfaceCallData(call);
          }
        );
        setData(resultCompleted);
      } else {
        setAlertError(true);
        setAlertMessage("Erro ao carregar chamadas!");
      }
    });
  };

  const onClickCall = (callId: number) => {
    setLocalStorage("infr-call-selected", `${callId}`);
    router.push("/admin/callDetails");
  };

  const onUpdate = () => {
    loadData();
  };

  const onDownloadCsv = async () => {
    if (data.length > 0) {
      await downloadCsv({
        classified: true,
        callStatusIdList: [3],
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
    } else {
      setAlertError(true);
      setAlertMessage("Sem chamadas para exportar aqui");
    }
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Chamadas Concluídas</title>
      </Head>
      <div>
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
        />
        <RoundButton icon={faFileCsv} onClick={onDownloadCsv} />
        <NabBar isMobileVisible={false} />
        <SideBar originPage={null} />
        <BottomBar />
        <div className={styles.completedContainer}>
          <div className={styles.listCompleteds}>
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
              <div className={styles.noHasCall}>
                <FontAwesomeIcon icon={faCircleExclamation} />
                <p>Nenhuma chamada concluída encontrada!</p>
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
    </>
  );
}
