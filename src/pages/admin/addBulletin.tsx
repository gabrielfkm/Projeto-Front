import Button from "@/components/buttons/button/button";
import ArrowBack from "@/components/general/arrowBack/arrowBack";
import NabBar from "@/components/general/navBar/navBar";
import SideBar from "@/components/general/sideBar/sideBar";
import styles from "@/styles/admin/addBulletin.module.scss";
import { faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import Alert from "@/components/alert/alert";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import { isAuthAdmin } from "@/utils/functions";
import { useRouter } from "next/router";
import { AlertType } from "@/utils/interfaces";
import { createBulletin } from "../../utils/requesters/admin/requester";

export default function AddBulletin() {
  const modalRef = useRef(null);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (isAuthAdmin()) {
      //Está autenticado
    } else {
      router.push("/login");
    }
  }, [router]);

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !(modalRef.current as any).contains(event.target)) {
      setIsModalOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const sendBulletin = () => {
    if (title == "" || description == "") {
      setAlertMessage("Preencha todos os campos!!");
      setAlertError(true);
    }

    if (title != "" && description != "") {
      setIsModalOpen(true);
    }
  };

  const confirmSendBulletin = () => {
    createBulletin(title, description).then((response) => {
      if (response.success) {
        setAlertMessage(response.message);
        setAlertSuccess(true);

        setTimeout(() => {
          router.push("/admin/bulletin");
        }, 1500);
      } else {
        setAlertMessage(response.message);
        setAlertError(true);
      }
      setIsModalOpen(false);
    });
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Adicionar Boletim</title>
      </Head>
      <div>
        <ConfirmModal
          isModalOpen={isModalOpen}
          icon={faPaperPlane}
          title="Tem certeza que deseja enviar?"
          colorTheme="green"
          titleButton="Sim"
          onClick={confirmSendBulletin}
          onCancel={() => {
            setIsModalOpen(false);
          }}
        />
        <Alert
          isShow={alertSuccess}
          text={alertMessage}
          type={AlertType.success}
          onClose={() => {
            setAlertSuccess(false);
          }}
        />
        <Alert
          isShow={alertError}
          text={alertMessage}
          type={AlertType.error}
          onClose={() => {
            setAlertError(false);
          }}
        />
        <ArrowBack
          title=""
          actions={
            <div onClick={(e)=>{
              e.stopPropagation();
            }} className={styles.addBulletinButtons2}>
              <Button text="Enviar" onClick={sendBulletin} />
            </div>
          }
        />
        <NabBar isMobileVisible={false} />
        <SideBar originPage="bulletin" />
        <div ref={modalRef} className={styles.addBulletinContainer}>
          <div className={styles.addBulletinForm}>
            <input
              value={title}
              placeholder="Título"
              onChange={(e) => {
                setTitle(e.target.value);
              }}
            />
            <textarea
              value={description}
              placeholder="Descrição"
              onChange={(e) => {
                setDescription(e.target.value);
              }}
            ></textarea>
          </div>
          <div className={styles.addBulletinButtons}>
            <Button text="Enviar" onClick={sendBulletin} />
          </div>
        </div>
      </div>
    </>
  );
}
