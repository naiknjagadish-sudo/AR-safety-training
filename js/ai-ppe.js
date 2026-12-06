/**
 * js/ai-ppe.js
 * Browser-based Computer Vision Demonstration using TensorFlow.js + COCO-SSD.
 *
 * CRITICAL ACCURACY & INTEGRITY CONTRACT:
 * 1. A general COCO-SSD model detects 80 everyday object classes (e.g. 'person',
 *    'chair', 'bottle', 'backpack'). It has NOT been trained or validated for
 *    industrial safety helmets, safety goggles, reflective vests, gloves, or boots.
 * 2. This module NEVER fabricates or simulates PPE detections.
 * 3. Every detected 'person' is explicitly labeled:
 *       "PPE status unknown (no validated PPE-specific model connected)"
 * 4. A clean integration adapter (`registerCustomPpeModel`) is provided so a
 *    validated TensorFlow.js PPE model (e.g. TF.js GraphModel trained on hardhat,
 *    vest, goggles classes) can be connected later.
 */

(function () {
  'use strict';

  const TFJS_CDN = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
  const COCO_CDN = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js';

  class AiVisionDemoController {
    constructor() {
      this.model = null;
      this.modelLoadPromise = null;
      this.customPpeAdapter = null; // Optional future PPE-specific model integration point
      this.customModelMeta = null;

      this.stream = null;
      this.runningCamera = false;
      this.rafId = null;
      this.els = {};
      this.state = 'idle'; // idle | loading-model | requesting-camera | active-camera | analyzed-image | stopped | error
    }

    attachDom(refs) {
      this.els = refs;
      this.updateStatusUI(this.state, 'Ready. Click "Start Camera AI Demo" or test with an uploaded image.');
    }

    /**
     * Future PPE-Specific Model Integration Hook
     * Example usage once a validated TF.js PPE model is trained and hosted:
     *
     *   const ppeGraphModel = await tf.loadGraphModel('/models/ppe-detector/model.json');
     *   window.FORGESAFE_AI_DEMO.registerCustomPpeModel(
     *     async (sourceEl) => {
     *       // Run inference on `sourceEl` (HTMLVideoElement or HTMLImageElement)
     *       // Return array: [{ label: 'hardhat', score: 0.94, bbox: [x, y, w, h], compliant: true }]
     *     },
     *     { name: 'Custom TF.js PPE Detector v1.0', classes: ['hardhat', 'vest', 'goggles'] }
     *   );
     */
    registerCustomPpeModel(detectorFn, meta) {
      if (typeof detectorFn !== 'function') {
        throw new Error('Custom PPE detector must be a function returning normalized predictions.');
      }
      this.customPpeAdapter = detectorFn;
      this.customModelMeta = meta || { name: 'Validated Custom PPE Model', classes: [] };
    }

    loadScriptOnce(src, globalCheck) {
      if (globalCheck()) return Promise.resolve();
      return new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
          existing.addEventListener('load', () => resolve());
          existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)));
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Could not load library from ${src}. Check internet connection.`));
        document.head.appendChild(script);
      });
    }

    async ensureModelLoaded() {
      if (this.model) return this.model;
      if (this.modelLoadPromise) return this.modelLoadPromise;

      this.updateStatusUI('loading-model', 'Loading TensorFlow.js and COCO-SSD general object model...');

      this.modelLoadPromise = (async () => {
        try {
          await this.loadScriptOnce(TFJS_CDN, () => typeof window.tf !== 'undefined');
          await this.loadScriptOnce(COCO_CDN, () => typeof window.cocoSsd !== 'undefined');
          this.model = await window.cocoSsd.load({ base: 'lite_mobilenet_v2' });
          return this.model;
        } catch (err) {
          this.modelLoadPromise = null;
          throw err;
        }
      })();

      return this.modelLoadPromise;
    }

    async startCameraDemo() {
      this.stopCameraDemo();

      if (!window.isSecureContext) {
        this.updateStatusUI(
          'error',
          'Camera access requires HTTPS or http://localhost (e.g., VS Code Live Server). You can still test using local image upload below.'
        );
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.updateStatusUI('error', 'Camera API (getUserMedia) is unavailable in this browser. Try local image upload instead.');
        return;
      }

      try {
        await this.ensureModelLoaded();
        this.updateStatusUI('requesting-camera', 'Requesting webcam permission...');

        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } }, audio: false });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        this.stream = stream;
        const video = this.els.video;
        if (!video) return;

        video.srcObject = stream;
        await video.play();

        this.runningCamera = true;
        if (this.els.placeholder) this.els.placeholder.style.display = 'none';
        if (this.els.stopBtn) this.els.stopBtn.disabled = false;
        this.updateStatusUI('active-camera', 'Camera active. Running real-time COCO-SSD object detection (PPE status: Unknown).');

        const loop = async () => {
          if (!this.runningCamera) return;
          if (video.readyState >= 2) {
            await this.detectAndDraw(video);
          }
          this.rafId = window.requestAnimationFrame(loop);
        };
        this.rafId = window.requestAnimationFrame(loop);
      } catch (err) {
        this.stopCameraDemo();
        let msg = err.message || 'Unable to start AI camera demo.';
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          msg = 'Camera permission denied by user or browser policy. Use the local image upload option to test TensorFlow.js without a camera.';
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          msg = 'No camera hardware detected on this device. Use local image upload to test TensorFlow.js detection.';
        } else if (err.name === 'NotReadableError') {
          msg = 'Camera is currently busy in another application.';
        }
        this.updateStatusUI('error', msg);
      }
    }

    stopCameraDemo() {
      this.runningCamera = false;
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.stream) {
        this.stream.getTracks().forEach(t => t.stop());
        this.stream = null;
      }
      if (this.els.video) {
        this.els.video.srcObject = null;
      }
      if (this.els.stopBtn) {
        this.els.stopBtn.disabled = true;
      }
      if (this.state === 'active-camera' || this.state === 'requesting-camera') {
        this.updateStatusUI('stopped', 'Camera stopped. Video stream released cleanly.');
      }
    }

    async analyzeImageFile(file) {
      if (!file) return;
      this.stopCameraDemo();

      try {
        await this.ensureModelLoaded();
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = async () => {
          if (this.els.placeholder) this.els.placeholder.style.display = 'none';
          await this.detectAndDraw(img);
          URL.revokeObjectURL(url);
          this.updateStatusUI(
            'analyzed-image',
            `Analyzed uploaded image (${file.name}). Showing actual COCO-SSD detections only; PPE status remains Unknown without a PPE-specific model.`
          );
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          this.updateStatusUI('error', 'Could not decode selected image file.');
        };
        img.src = url;
      } catch (err) {
        this.updateStatusUI('error', err.message || 'Failed to analyze image.');
      }
    }

    async analyzeSampleWorkerImage() {
      this.stopCameraDemo();
      const sampleUrl = window.FORGESAFE_DATA?.PHOTOS?.workerPpe?.url;
      if (!sampleUrl) return;

      try {
        await this.ensureModelLoaded();
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = async () => {
          try {
            if (this.els.placeholder) this.els.placeholder.style.display = 'none';
            await this.detectAndDraw(img);
            this.updateStatusUI(
              'analyzed-image',
              'Analyzed Wikimedia industrial worker photo. COCO-SSD detects general objects (e.g., person); PPE compliance remains Unknown without a validated PPE model.'
            );
          } catch (corsErr) {
            this.updateStatusUI(
              'error',
              'Remote image blocked canvas pixel inspection (CORS). Please select a local photo via "Upload Test Image" to run TensorFlow.js directly.'
            );
          }
        };
        img.onerror = () => {
          this.updateStatusUI(
            'error',
            'Could not load remote sample photo (offline or blocked). Use "Upload Test Image" with any local photo.'
          );
        };
        img.src = sampleUrl;
      } catch (err) {
        this.updateStatusUI('error', err.message || 'Model failed to initialize.');
      }
    }

    async detectAndDraw(sourceEl) {
      const canvas = this.els.canvas;
      if (!canvas || !this.model) return;

      const w = sourceEl.videoWidth || sourceEl.naturalWidth || 640;
      const h = sourceEl.videoHeight || sourceEl.naturalHeight || 480;
      if (!w || !h) return;

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(sourceEl, 0, 0, w, h);

      const predictions = await this.model.detect(sourceEl);
      let customPpePredictions = [];
      if (this.customPpeAdapter) {
        customPpePredictions = await this.customPpeAdapter(sourceEl);
      }

      // Draw actual COCO-SSD detections cleanly
      ctx.lineWidth = Math.max(2, Math.round(w / 240));
      ctx.font = `600 ${Math.max(13, Math.round(w / 38))}px Inter, Segoe UI, sans-serif`;

      predictions.forEach(pred => {
        const [x, y, bw, bh] = pred.bbox;
        const pct = Math.round(pred.score * 100);
        const isPerson = pred.class === 'person';

        ctx.strokeStyle = isPerson ? '#f59e0b' : '#38bdf8';
        ctx.strokeRect(x, y, bw, bh);

        const label = isPerson
          ? `person (${pct}%) · PPE status unknown`
          : `${pred.class} (${pct}%)`;
        const textWidth = ctx.measureText(label).width;
        const boxY = Math.max(22, y);

        ctx.fillStyle = isPerson ? '#0f1e36' : '#1e293b';
        ctx.fillRect(x, boxY - 22, textWidth + 14, 22);
        ctx.fillStyle = isPerson ? '#fbbf24' : '#e0f2fe';
        ctx.fillText(label, x + 7, boxY - 6);
      });

      // Render future custom PPE predictions ONLY if a validated adapter was registered
      customPpePredictions.forEach(ppe => {
        const [x, y, bw, bh] = ppe.bbox;
        ctx.strokeStyle = ppe.compliant ? '#22c55e' : '#ef4444';
        ctx.strokeRect(x, y, bw, bh);
      });

      this.renderDetectionSummary(predictions, customPpePredictions);
    }

    renderDetectionSummary(predictions, customPpePredictions) {
      if (!this.els.resultsList) return;
      const peopleCount = predictions.filter(p => p.class === 'person').length;
      const ppeHeadline = this.customPpeAdapter
        ? `<div class="notice-box safe"><strong>Custom PPE Model Connected:</strong> ${this.customModelMeta?.name || 'Custom Model'} (${customPpePredictions.length} PPE detections)</div>`
        : `<div class="notice-box amber">
            <strong>PPE Status: Unknown</strong> — No validated PPE-specific model is connected.
            COCO-SSD detected <strong>${peopleCount}</strong> person(s) and <strong>${predictions.length}</strong> total general object(s),
            but cannot verify safety helmets, vests, goggles, gloves, or boots.
          </div>`;

      const rows = predictions.length
        ? predictions
            .map(p => {
              const pct = Math.round(p.score * 100);
              return `
                <div class="list-row">
                  <div class="list-row-main">
                    <strong>Class: <code>${p.class}</code></strong>
                    <small>${p.class === 'person' ? 'PPE compliance: Unknown (requires validated PPE model)' : 'General COCO-SSD object class'}</small>
                  </div>
                  <span class="badge ${p.class === 'person' ? 'badge-amber' : 'badge-info'}">${pct}% conf</span>
                </div>
              `;
            })
            .join('')
        : '<p style="margin:8px 0 0; font-size:13px; color:var(--text-muted);">No COCO-SSD objects exceeded confidence threshold in this frame.</p>';

      this.els.resultsList.innerHTML = ppeHeadline + '<div style="margin-top:12px;">' + rows + '</div>';
    }

    updateStatusUI(nextState, message) {
      this.state = nextState;
      const toneMap = {
        idle: '',
        'loading-model': 'amber',
        'requesting-camera': 'amber',
        'active-camera': 'safe',
        'analyzed-image': 'safe',
        stopped: '',
        error: 'danger'
      };
      const labelMap = {
        idle: 'Idle',
        'loading-model': 'Loading Model',
        'requesting-camera': 'Requesting Camera',
        'active-camera': 'Camera Active',
        'analyzed-image': 'Image Analyzed',
        stopped: 'Camera Stopped',
        error: 'Error'
      };

      if (this.els.statusBadge) {
        this.els.statusBadge.textContent = labelMap[nextState] || nextState;
      }
      if (this.els.statusBox) {
        this.els.statusBox.className = `notice-box ${toneMap[nextState] || ''}`;
        this.els.statusBox.textContent = message;
      }
    }
  }

  window.FORGESAFE_AI_DEMO = new AiVisionDemoController();
})();
