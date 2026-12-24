import { gameText } from './gameText';
import styles from './ReadPrompt.module.css';

type ReadPromptProps = {
  description: string;
  // Ocena odgovora z razdaljo in točkami, prisotna šele po oddanem odgovoru
  result?: string;
};

// QuestionPanel vsebino prikaže znotraj odstavka, zato so tu samo vrstični elementi
const ReadPrompt = ({ description, result }: ReadPromptProps) => (
  <span className={styles.prompt}>
    {result !== undefined && (
      <strong className={styles.result} role="status">
        {result}
      </strong>
    )}
    <span
      className={styles.description}
      lang="en"
      role="region"
      aria-label={gameText.readAndLocate.descriptionLabel}
      tabIndex={0}
    >
      {description}
    </span>
  </span>
);

export default ReadPrompt;
