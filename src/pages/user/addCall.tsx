import Alert from "@/components/alert/alert";
import Button from "@/components/buttons/button/button";
import Input from "@/components/forms/input/input";
import Select from "@/components/forms/select/select";
import SlideImages from "@/components/forms/slideImages/slideImages";
import TextArea from "@/components/forms/textArea/textArea";
import ConfirmModal from "@/components/modals/confirmModal/confirmModal";
import ArrowBack from "@/components/user/general/arrowBack/arrowBack";
import NavBar from "@/components/user/general/navBar/navBar";
import SideBar from "@/components/user/general/sideBar/sideBar";
import { listBlockAndFloors } from "../../utils/requesters/requester";
import { createCall } from "../../utils/requesters/user/requester";
import styles from "@/styles/user/addCall.module.scss";
import { isAuthUser } from "@/utils/functions";
import { AlertType, Iblock, Ifloor } from "@/utils/interfaces";
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

export default function AddCall() {
  const modalRef = useRef(null);
  const router = useRouter();

  const [blocks, setBlocks] = useState<Iblock[]>([]);
  const [floors, setFloors] = useState<Ifloor[]>([]);

  useEffect(() => {
    if (isAuthUser()) {
      //Está autenticado
      loadData();
    } else {
      router.push("/login");
    }
  }, [router]);

  const loadData = async () => {
    await listBlockAndFloors().then((res) => {
      setBlocks(res);
    });
  };

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [blockSelected, setBlockSelected] = useState("");
  const [blockSelectedIndex, setBlockSelectedIndex] = useState(0);
  const [floorSelected, setFloorSelected] = useState("");
  const [floorSelectedId, setFloorSelectedId] = useState(0);
  const [files, setFiles] = useState<File[]>([]);

  const [isValidTitle, setIsValidTitle] = useState(true);
  const [isValidDescription, setIsValidDescription] = useState(true);
  const [isValidBlockSelected, setIsValidBlockSelected] = useState(true);
  const [isValidFloorSelected, setIsValidFloorSelected] = useState(true);
  const [isValidFiles, setIsValidFiles] = useState(true);

  const [alertError, setAlertError] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [alertMessage, setAlertMessage] = useState("Algo deu errado!");
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const save = () => {
    if (title == "") {
      setIsValidTitle(false);
    }
    if (description == "") {
      setIsValidDescription(false);
    }
    if (blockSelected == "") {
      setIsValidBlockSelected(false);
    }
    if (floorSelected == "") {
      setIsValidFloorSelected(false);
    }
    if (files.length == 0) {
      setIsValidFiles(false);
    }

    if (
      title != "" &&
      description != "" &&
      blockSelected != "" &&
      floorSelected != "" &&
      files.length > 0
    ) {
      setIsModalOpen(true);
    }
  };

  const confirmSendCall = () => {
    createCall(title, description, floorSelectedId, files).then((response) => {
      setIsModalOpen(false);
      setAlertMessage(response.message);
      if (response.success) {
        setAlertSuccess(true);

        setTimeout(() => {
          router.push("/user");
        }, 1500);
      } else {
        setAlertError(true);
      }
    });
  };

  return (
    <>
      <Head>
        <title>Infra Reporte - Adicionar chamada</title>
      </Head>
      <div>
        <ConfirmModal
          isModalOpen={isModalOpen}
          icon={faCircleExclamation}
          title="Todos os dados da chamada estão corretos?"
          subtitle="Você não poderá editar ou deletar esta chamada"
          colorTheme="green"
          titleButton="Sim"
          onClick={confirmSendCall}
          onCancel={() => {
            setIsModalOpen(false);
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
        <Alert
          isShow={alertSuccess}
          text={alertMessage}
          type={AlertType.success}
          onClose={() => {
            setAlertSuccess(false);
          }}
        />
        <ArrowBack title="Adicionar chamada" />
        <NavBar />
        <SideBar />
        <div ref={modalRef} className={styles.AddCallContainer}>
          <div className={styles.addCallForm}>
            <Input
              placeholder="Título"
              type="string"
              value={title}
              onChange={(value) => {
                if (value == "") {
                  setIsValidTitle(false);
                } else {
                  setIsValidTitle(true);
                }
                setTitle(value);
              }}
              isValid={isValidTitle}
            />
            <div className={styles.addCallFormSelects}>
              <Select
                defaltText="Selecionar bloco"
                isValid={isValidBlockSelected}
                values={blocks.map((block) => block.name)}
                selectedValue={blockSelected}
                onChange={(value) => {
                  setIsValidBlockSelected(true);
                  setBlockSelected(value);

                  let selectedBlock = blocks.find(
                    (block) => block.name === value
                  );
                  setFloors(selectedBlock?.floors ?? blocks[0].floors);

                  let selectedBlockIndex = blocks.findIndex(
                    (block) => block.name === value
                  );
                  setBlockSelectedIndex(selectedBlockIndex);

                  //Resetar andar
                  setFloorSelectedId(0);
                  setFloorSelected("");
                }}
              />
              <div className={styles.separated}></div>
              <Select
                disable={floors.length == 0}
                defaltText="Selecionar andar"
                isValid={isValidFloorSelected}
                values={floors.map((floor) => floor.name)}
                selectedValue={floorSelected}
                onChange={(value) => {
                  setIsValidFloorSelected(true);
                  let selectedFloor = blocks[blockSelectedIndex].floors.find(
                    (floor) => floor.name === value
                  );
                  setFloorSelectedId(selectedFloor?.id ?? 0);
                  setFloorSelected(value);
                }}
              />
            </div>
            <TextArea
              placeholder="Descrição"
              value={description}
              onChange={(value) => {
                if (value == "") {
                  setIsValidDescription(false);
                } else {
                  setIsValidDescription(true);
                }
                setDescription(value);
              }}
              isValid={isValidDescription}
            />
            <SlideImages
              onRemove={(position: number) => {
                const newFiles = [...files];
                newFiles.splice(position, 1);
                setFiles(newFiles);
                if (newFiles.length == 0) {
                  setIsValidFiles(false);
                }
              }}
              images={files}
              isValid={isValidFiles}
            />
            <input
              className={styles.addFile}
              accept=".png, .jpg, .jpeg"
              id="add-image"
              type="file"
              onChange={(e) => {
                if (files.length == 5) {
                  setAlertMessage("Limite de imagens atingido!");
                  setAlertError(true);
                } else {
                  let selectedFiles = e.target.files;
                  if (selectedFiles && selectedFiles.length > 0) {
                    setFiles([...files, selectedFiles[0]]);
                    setIsValidFiles(true);
                  }
                }
                // Limpar o valor do input file
                e.target.value = "";
              }}
            />

            <Button text="Enviar chamada" onClick={save} />
          </div>
        </div>
      </div>
    </>
  );
}
