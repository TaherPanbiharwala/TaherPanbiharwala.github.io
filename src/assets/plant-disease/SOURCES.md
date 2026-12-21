# Plant disease photos — sources and licences

Used on `/projects/plant-disease` (the lab-vs-field comparison). Each file was re-encoded with Pillow to drop
embedded metadata; pixels are unchanged. Originals are kept in `.tooling/downloads/plant-photos/` (not committed).
Downloaded 2026-12-21.

## Lab photos — PlantVillage

Licence: CC BY-SA 3.0 (as stated on the dataset card, https://huggingface.co/datasets/mohanty/PlantVillage).
Files taken from the dataset author's repository, https://github.com/spMohanty/PlantVillage-Dataset, `raw/color/`.
Citation: Hughes, D. P. and Salathé, M., "An open access repository of images on plant health to enable the
development of mobile disease diagnostics", arXiv:1511.08060 (2015).

| File | Source |
| --- | --- |
| lab-tomato-early-blight.jpg | `Tomato___Early_blight/0012b9d2-2130-4a06-a834-b1f3af34f57e___RS_Erly.B 8389.JPG` |
| lab-squash-powdery-mildew.jpg | `Squash___Powdery_mildew/0045a100-36d3-45df-b417-d487d6e07eb4___UMD_Powd.M 0003.JPG` |
| lab-apple-scab.jpg | `Apple___Apple_scab/00075aa8-d81a-4184-8541-b692b78d398a___FREC_Scab 3335.JPG` |
| lab-potato-late-blight.jpg | `Potato___Late_blight/0051e5e8-d1c4-4a84-bf3a-a426cdad6285___RS_LB 4640.JPG` |

## Field photos — PlantDoc

Licence: CC BY 4.0 (https://github.com/pratikkayal/PlantDoc-Dataset). PlantDoc's images were collected from the
web, so the copyright of individual photos may sit with their original photographers.
Citation: Singh, D. et al., "PlantDoc: A Dataset for Visual Plant Disease Detection", CoDS-COMAD 2020.

| File | Source (test split) |
| --- | --- |
| field-tomato-early-blight.jpg | `test/Tomato Early blight leaf/Shoemaker_7068.JPG.jpg` |
| field-squash-powdery-mildew.jpg | `test/Squash Powdery mildew leaf/Powdery-Mildew-on-squash.jpg` |
| field-apple-scab.jpg | `test/Apple Scab Leaf/apples_apple-scab_01_zoom.jpg` |
| field-potato-late-blight.jpg | `test/Potato leaf late blight/LateBlight04.jpg` |

Rejected candidates (not used): slides and photos with text or credit overlays, watermarked photos (every usable
corn-rust photo carried one), and photos whose label looked wrong (a grape leaf filed as squash, a tomato leaf filed
as potato).
