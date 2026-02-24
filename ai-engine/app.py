from flask import Flask, request, jsonify
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)

from services.text_service import analyze_text
from services.audio_service import analyze_audio
from services.facial_service import analyze_facial
from services.fusion_service import fuse_modalities

@app.route('/health')
def health(): return jsonify({ 'ok':True, 'service':'MHMS AI Engine v2' })

@app.route('/ai/text/analyze', methods=['POST'])
def text(): return jsonify(analyze_text(request.get_json().get('text','')))

@app.route('/ai/audio/analyze', methods=['POST'])
def audio(): return jsonify(analyze_audio(request.get_json() or {}))

@app.route('/ai/facial/analyze', methods=['POST'])
def facial(): return jsonify(analyze_facial(request.get_json() or {}))

@app.route('/ai/fusion/compute', methods=['POST'])
def fusion(): return jsonify(fuse_modalities(request.get_json() or {}))

if __name__ == '__main__':
    port = int(os.environ.get('FLASK_PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
