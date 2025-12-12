import { useRouter } from "next/router";
import styles from "../styles/errorImage.module.scss";

export default function ErrorImage() {
  const router = useRouter();

  return (
    <div className={styles.container}>
      <p>Houve um erro ao exibir a imagem, o arquivo pode ser inexistente</p>
      <button
        onClick={() => {
          router.push("/login");
        }}
      >
        Voltar para início
      </button>
    </div>
  );
}
