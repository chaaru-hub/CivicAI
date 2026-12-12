# Training the CivicAI image model (Teachable Machine)

CivicAI classifies issue photos in the browser with TensorFlow.js. The model is
trained in Google Teachable Machine and its exported files go in `public/model/`.
Until those files are added, the report form still works: it asks the citizen to
choose the category by hand.

## 1. Collect training images

Create one folder per class on your computer. **Folder/class names must be exactly these:**

| Class name          | What to photograph                                         | Department it maps to               |
| ------------------- | ---------------------------------------------------------- | ----------------------------------- |
| `pothole`           | Holes and broken asphalt on roads                          | Roads & Infrastructure              |
| `fallen_tree`       | Fallen trees or large branches on roads/footpaths          | Parks & Forestry Department         |
| `garbage`           | Garbage heaps, overflowing bins, dumped waste              | Solid Waste Management              |
| `water_leak`        | Burst pipes, water gushing or pooling from a pipe          | Water Supply & Sewage (MWSSB)       |
| `manhole`           | Open or broken manhole covers                              | Water Supply & Sewage (MWSSB)       |
| `drainage`          | Overflowing drains, sewage on the road, blocked gutters    | Water Supply & Sewage (MWSSB)       |
| `streetlight`       | Broken/damaged/dark streetlights (night photos help)       | Electricity & Lighting (TANGEDCO)   |
| `electrical_hazard` | Hanging/exposed wires, open junction boxes, sparking poles | Electricity & Lighting (TANGEDCO)   |
| `traffic_signal`    | Broken, fallen or dark traffic signals                     | Traffic & Infrastructure            |
| `other`             | Normal clean roads, buildings, people, selfies, documents  | (not an issue – lowers confidence)  |

The `other` class is important. Without it, the model must pick one of the 9 issues
for every photo, even a selfie. With it, unrelated photos get low confidence and the
citizen is asked to choose.

How many and what kind:

1. **At least 100 images per class, ideally 200–300.** Keep the classes roughly equal in size.
2. **Variety beats quantity.** Different streets, angles, distances, times of day, weather
   (rain/dry), phones. Avoid 50 near-identical shots of the same pothole.
3. **Put the problem in the centre of the photo.** CivicAI crops the centre square of each
   photo before classifying, the same as Teachable Machine does.
4. **Use real street photos**, like the ones citizens will upload. Avoid stock photos with
   watermarks, text overlays, or studio lighting.
5. **Classes that look alike** (`water_leak` / `drainage` / `manhole`, and `streetlight` /
   `electrical_hazard`) need extra, clearly different examples, or the model will confuse them.
6. **Keep 10–20 photos per class aside** and do not train on them. You will use them to test.
7. Sources: your own and your team's phone photos (best), and public datasets whose licence
   allows this use (for example pothole and garbage datasets on Kaggle). Check each licence.

## 2. Train in Teachable Machine

1. Open https://teachablemachine.withgoogle.com/ → **Get Started** → **Image Project** →
   **Standard image model**.
2. Rename "Class 1" to `pothole` (click the pencil icon). Rename "Class 2" to `fallen_tree`.
3. Click **Add a class** for each remaining name in the table above, including `other`.
   Spelling matters. `Fallen Tree` also works, but `Tree` or `Potholes` will **not** match.
4. In each class click **Upload** → **Choose images from your files**, and select that
   folder's photos (you can select many files at once).
5. Optional: open **Advanced**. The defaults (Epochs 50, Batch size 16, Learning rate 0.001)
   are fine to start with. If accuracy is low with lots of data, try Epochs 100.
6. Click **Train Model** and keep the browser tab open until it finishes.
7. **Test:** in the Preview panel switch the input from Webcam to **File** and upload your
   held-back test photos. Check that the right class wins with a high percentage.
8. Under **Advanced → Under the hood** you can see accuracy per class and a confusion matrix.
   If two classes are often confused, add more distinct examples for them and retrain.

## 3. Export and add the files to CivicAI

1. Click **Export Model** → **Tensorflow.js** tab → select **Download** (not "Upload my model")
   → **Download my model**.
2. You get a zip such as `converted_keras.zip` / `tm-my-image-model.zip` with three files:
   - `model.json`
   - `metadata.json`
   - `weights.bin`
3. Unzip and copy **all three** files into `public/model/` in this project:

   ```
   CivicAI/
     public/
       model/
         model.json
         metadata.json
         weights.bin
   ```

4. Run `npm run dev`, open the report page, and upload a GPS-tagged photo. The form shows
   the detected category and its real confidence. Open the browser console: if any class name
   is not recognised, CivicAI logs `Model classes treated as "not a civic issue": [...]`.
   Only `other` (or other non-issue classes you added on purpose) should be listed there.
5. Commit the three files. `npm run build` copies them to `dist/model/` automatically.

When you retrain later, always replace **all three files together**. A `metadata.json` from
one training run does not match a `model.json`/`weights.bin` from another.

## 4. How the app uses the model

- Confidence **≥ 70%**: category, department, severity, title and description are filled in.
  The citizen can still change them.
- Confidence **< 70%**, or the model files are missing: nothing is auto-filled and the
  category box is highlighted so the citizen chooses manually.
- The model's prediction and confidence are saved with the complaint (`aiDetection`), so
  officers can see what the AI suggested.
- The threshold is `AI_CONFIDENCE_THRESHOLD` in `src/utils/aiSimulator.ts`.

## 5. Troubleshooting

| Problem                                         | Fix                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| "AI model not found"                            | The three files are not in `public/model/`, or are in a sub-folder.                  |
| "metadata.json lists N classes but model outputs M" | Files come from different exports. Re-export and copy all three again.          |
| "None of the model classes match"               | Class names were not renamed. Rename them in Teachable Machine and re-export.        |
| Everything is detected as one class             | Unbalanced data. Add images to the other classes and retrain.                         |
| Confidence is always low                        | Too few/too similar images, or the issue is not in the centre of the photo.           |
