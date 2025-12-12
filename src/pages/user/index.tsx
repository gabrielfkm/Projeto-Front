import Button from "@/components/buttons/button/button";
import RoundButton from "@/components/buttons/roundButton/roundButton";
import Call from "@/components/user/call/call";
import BottomBar from "@/components/user/general/bottomBar/bottomBar";
import NavBar from "@/components/user/general/navBar/navBar";
import SideBar from "@/components/user/general/sideBar/sideBar";
import { listCallByUser } from "../../utils/requesters/user/requester";
import styles from "@/styles/user/home.module.scss";
import { isAuthUser, setLocalStorage } from "@/utils/functions";
import { AlertType, IuserCallType } from "@/utils/interfaces";
import { faAdd, faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Alert from "@/components/alert/alert";
import Pagination from "@/components/pagination/pagination";

export default function Home() {
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [quantityPage, setQuantityPage] = useState(1);
  const [data, setData] = useState<IuserCallType[]>([]);

  const [alertError, setAlertError] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");

  useEffect(() => {
    if (isAuthUser()) {
      //Está autenticado
      loadData();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/login");
    }
  }, [page]);

  const loadData = async () => {
    await listCallByUser(page - 1).then((res) => {
      if (res.success == true) {
        setData(res.response.content);
        setQuantityPage(res.response.totalPages);
      } else {
        setAlertError(true);
        setAlertMessage(res.message);
      }
    });
  };

  const onClickCall = (callId: number) => {
    setLocalStorage("infr-call-selected", `${callId}`);
    router.push("/user/callDetails");
  };

  const addCall = () => {
    router.push("/user/addCall");
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Início</title>
      </Head>
      <div className={styles.homeContainer}>
        <NavBar />
        <SideBar />
        <BottomBar />
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
        />
        {data.length > 0 ? (
          <div className={styles.listCall}>
            <div className={styles.listCallsMinHeight}>
              {data.length > 0 ? (
                data.map((e, index) => {
                  return (
                    <Call
                      onClick={() => {
                        onClickCall(e.id);
                      }}
                      key={index}
                      id={e.id}
                      images={e.callImages}
                      title={e.title}
                      description={e.description}
                      date={e.dateTime}
                      status={
                        e.callStatus != null
                          ? e.callStatus.callStatusName
                          : null
                      }
                      isActived={e.active}
                      justification={e.justification}
                      numberUnseenComments={e.numberUnseenComments}
                    />
                  );
                })
              ) : (
                <div className={styles.filterNoHasResult}>Nada encontrado!</div>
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
            <div>
              <RoundButton icon={faAdd} onClick={addCall} />
            </div>
          </div>
        ) : (
          <div className={styles.noHasCall}>
            <FontAwesomeIcon icon={faCircleExclamation} />
            <p>Nenhuma chamada no sistema</p>
            <div className={styles.noHasbutton}>
              <Button icon={faAdd} text="Adicionar" onClick={addCall} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
