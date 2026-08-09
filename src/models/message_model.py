# Location: src/models/message_model.py
# BERT-based message classifier for scam SMS/WhatsApp detection

import os
import numpy as np
import torch
from transformers import (
    BertTokenizer,
    BertForSequenceClassification,
    Trainer,
    TrainingArguments,
)
from torch.utils.data import Dataset
from sklearn.metrics import accuracy_score, f1_score
from src.utils.constants import (
    BERT_MODEL_NAME, BERT_EPOCHS, BERT_LEARNING_RATE,
    BERT_BATCH_SIZE, MAX_TEXT_LENGTH, MESSAGE_MODEL_PATH, RANDOM_STATE
)
from src.utils.helpers import get_logger

logger = get_logger(__name__)

# ---------------------------------------------------------------------------
# Dataset class
# ---------------------------------------------------------------------------

class MessageDataset(Dataset):
    """PyTorch Dataset for BERT fine-tuning."""

    def __init__(self, texts: list, labels: list, tokenizer, max_length: int = 128):
        self.encodings = tokenizer(
            texts,
            truncation=True,
            padding=True,
            max_length=max_length,
            return_tensors="pt",
        )
        self.labels = torch.tensor(labels, dtype=torch.long)

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, idx):
        item = {key: val[idx] for key, val in self.encodings.items()}
        item["labels"] = self.labels[idx]
        return item

# ---------------------------------------------------------------------------
# Metrics
# ---------------------------------------------------------------------------

def compute_metrics(eval_pred):
    logits, labels = eval_pred
    predictions    = np.argmax(logits, axis=-1)
    return {
        "accuracy": accuracy_score(labels, predictions),
        "f1":       f1_score(labels, predictions, average="weighted"),
    }

# ---------------------------------------------------------------------------
# Train
# ---------------------------------------------------------------------------

def train_message_model(train_texts: list, train_labels: list,
                         val_texts: list,   val_labels: list,
                         save_path: str = MESSAGE_MODEL_PATH):
    """
    Fine-tune BERT for binary scam message classification.

    Args:
        train_texts:  List of training message strings
        train_labels: List of labels (0=genuine, 1=scam)
        val_texts:    Validation texts
        val_labels:   Validation labels
        save_path:    Directory to save fine-tuned model

    Returns:
        (model, tokenizer)
    """
    logger.info(f"Loading BERT tokenizer: {BERT_MODEL_NAME}")
    tokenizer = BertTokenizer.from_pretrained(BERT_MODEL_NAME)

    logger.info("Creating datasets...")
    train_dataset = MessageDataset(train_texts, train_labels, tokenizer)
    val_dataset   = MessageDataset(val_texts,   val_labels,   tokenizer)

    logger.info("Loading BERT model for sequence classification...")
    model = BertForSequenceClassification.from_pretrained(
        BERT_MODEL_NAME,
        num_labels=2,
    )

    os.makedirs(save_path, exist_ok=True)

    training_args = TrainingArguments(
        output_dir=save_path,
        num_train_epochs=BERT_EPOCHS,
        per_device_train_batch_size=BERT_BATCH_SIZE,
        per_device_eval_batch_size=BERT_BATCH_SIZE,
        learning_rate=BERT_LEARNING_RATE,
        evaluation_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="f1",
        warmup_steps=100,
        weight_decay=0.01,
        logging_dir=f"{save_path}/logs",
        seed=RANDOM_STATE,
    )

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=train_dataset,
        eval_dataset=val_dataset,
        compute_metrics=compute_metrics,
    )

    logger.info("Starting BERT fine-tuning... (this takes 20-60 mins on CPU)")
    trainer.train()

    model.save_pretrained(save_path)
    tokenizer.save_pretrained(save_path)
    logger.info(f"BERT model saved to {save_path}")

    return model, tokenizer

# ---------------------------------------------------------------------------
# Predict
# ---------------------------------------------------------------------------

def predict_message(text: str, model=None, tokenizer=None,
                    model_path: str = MESSAGE_MODEL_PATH) -> dict:
    """
    Predict if a message is a scam.

    Args:
        text:       Raw message string
        model:      Loaded BERT model (loads from disk if None)
        tokenizer:  Loaded tokenizer (loads from disk if None)
        model_path: Path to saved BERT model folder

    Returns:
        {"is_scam": bool, "scam_probability": float, "genuine_probability": float}
    """
    if model is None or tokenizer is None:
        if not os.path.exists(model_path):
            return {"error": "BERT model not found. Run training first."}
        logger.info(f"Loading BERT model from {model_path}")
        tokenizer = BertTokenizer.from_pretrained(model_path)
        model     = BertForSequenceClassification.from_pretrained(model_path)

    model.eval()

    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=128,
    )

    with torch.no_grad():
        outputs = model(**inputs)
        probs   = torch.softmax(outputs.logits, dim=-1)[0].numpy()

    genuine_prob = float(probs[0])
    scam_prob    = float(probs[1])

    return {
        "is_scam":            scam_prob > 0.5,
        "scam_probability":   round(scam_prob, 4),
        "genuine_probability": round(genuine_prob, 4),
    }