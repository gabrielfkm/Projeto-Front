import Alert from "@/components/alert/alert";
import BottomBar from "@/components/general/bottomBar/bottomBar";
import NabBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import styles from "@/styles/admin/deleted.module.scss";
import { motion } from "framer-motion";
import {
  getDate,
  isAuthAdmin,
  setLocalStorage,
} from "@/utils/functions";
import { AlertType, IadminCallType, IcallType } from "@/utils/interfaces";
import { downloadCsv, listCall } from "@/utils/requesters/admin/requester";
import {
  faCircleExclamation,
  faFileCsv,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { InterfaceCallData } from ".";
import Call from "@/components/call/call";
import Pagination from "@/components/pagination/pagination";
import RoundButton from "@/components/buttons/roundButton/roundButton";
import FilterBar from "@/components/filter/filter";
import Select from "@/components/forms/select/select";

export default function Deleted() {
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [quantityPage, setQuantityPage] = useState(1);

  const [data, setData] = useState<IadminCallType[]>([]);
  const categories = [
    "TODOS",
    "PENDENTE",
    "EM PROGRESSO",
    "CONCLUIDO",
  ]
  const [alertError, setAlertError] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");
  const [selected, setSelected] = useState(categories[0]);
  const [filteredItems, setFilteredItems] = useState<IadminCallType[]>([]);

 

  useEffect(() => {
    if (isAuthAdmin()) {
      loadData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      router.push("/login");
    }
  }, [page]);


  useEffect(() => {
    const filtered = data.filter(item => {
      let isCallStatusCorrect = item.callStatus != null && item.callStatus?.toLowerCase() == selected.toLowerCase();
      let isCallAll = selected == categories[0];

      return isCallAll || isCallStatusCorrect;
    });

    setFilteredItems(filtered);
  }, [selected]);

  const loadData = async () => {
    await listCall(page - 1, {
      active: false,
    }).then((data) => {
      if (data.success) {
        let resultCompleted: IadminCallType[] = data.response.content.map(
          (call: any) => {
            return InterfaceCallData(call);
          }
        );
        setData(resultCompleted);
        setFilteredItems(resultCompleted);
      } else {
        setAlertError(true);
        setAlertMessage("Erro ao carregar chamadas!");
      }
    });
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
            const csvContent = await res.response.text();

            const blob = new Blob([csvContent], {
              type: "text/csv;charset=utf-8;",
            });

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute(
              "download",
              `infrareport-chamadas-${getDate()}.csv`
            );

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
        <title>Infra Reporte - Chamadas arquivadas</title>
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
        <div className={styles.deletedContainer}>

          <div className={styles.listDeleteds}>
            <Select
              key={1}
              defaltText="Status"
              isValid={true}
              values={categories}
              selectedValue={selected}
              onChange={(value) => { setSelected(value); }}
            />,
            {filteredItems.length > 0 ? (
              filteredItems.map((e, index) => {
                return (
                  <Call
                    onClick={() => {}}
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
                    active={true}
                  />
                );
              })
            ) : (
              <div className={styles.noHasCall}>
                <FontAwesomeIcon icon={faCircleExclamation} />
                <p>Nenhuma chamada arquivado encontrada!</p>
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
