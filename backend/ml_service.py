import json
import torch
import io
from PIL import Image
import torchvision.transforms as transforms

class InsectClassifier:
    def __init__(self, model_path):
        self.device = torch.device('cpu')
        
        # Load TorchScript model
        self.model = torch.jit.load(model_path, map_location=self.device)
        self.model.eval()
        
        # Load metadata kelas dari artifacts
        metadata_path = model_path.replace('model_torchscript.pt', 'model_metadata.json')
        with open(metadata_path, 'r') as f:
            metadata = json.load(f)
        
        self.class_names = metadata['class_names']
        self.idx_to_class = {int(k): v for k, v in metadata['idx_to_class'].items()}
        self.img_size = metadata['img_size']
        self.mean = metadata['imagenet_mean']
        self.std = metadata['imagenet_std']
        
        # Transform sama seperti eval_transforms saat training
        self.transform = transforms.Compose([
            transforms.Resize((self.img_size, self.img_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=self.mean, std=self.std),
        ])
        
        print(f'Model loaded: {len(self.class_names)} kelas')

    def predict(self, image_bytes, top_k=3):
        if len(image_bytes) == 0:
            raise ValueError("File gambar kosong")
        # Buka gambar dari bytes
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        
        # Preprocessing
        tensor = self.transform(image).unsqueeze(0).to(self.device)
        
        # Inference
        with torch.no_grad():
            outputs = self.model(tensor)
            probs = torch.softmax(outputs, dim=1)[0]
        
        # Ambil top-k prediksi
        top_probs, top_indices = torch.topk(probs, k=top_k)
        
        predictions = [
            {
                'class': self.idx_to_class[idx.item()],
                'prob': round(top_probs[i].item(), 4)
            }
            for i, idx in enumerate(top_indices)
        ]
        
        return predictions