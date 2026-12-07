package com.agrinex.coreservice.risk.agrio;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtException;
import ai.onnxruntime.OrtSession;

import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.risk.agrio.dto.AgrioDiagnosisResponse;
import com.agrinex.coreservice.risk.agrio.dto.AgrioRiskResponse;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

import jakarta.annotation.PostConstruct;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;

import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;

import java.nio.FloatBuffer;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.springframework.http.HttpStatus.BAD_GATEWAY;
import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;


@Service
@RequiredArgsConstructor
public class AgrioRiskService {

    private final WebClient.Builder webClientBuilder;
    private final FarmService farmService;
    private final ObjectMapper objectMapper;

    /*
     * ---------------------------------------------------------------------
     * Existing Agrio configuration
     * ---------------------------------------------------------------------
     *
     * getDiseaseRisk() still uses the existing Agrio Disease Risk API.
     *
     * The image diagnosis endpoint does NOT use Agrio anymore.
     * It uses the local ONNX model below.
     */
    @Value("${agrio.api-key:}")
    private String apiKey;

    @Value("${agrio.base-url:https://agrio-api-gateway-6it0wqn1.uc.gateway.dev/v1}")
    private String baseUrl;


    /*
     * ---------------------------------------------------------------------
     * Local ONNX Crop Disease Model
     * ---------------------------------------------------------------------
     */

    private static final String MODEL_RESOURCE =
            "models/efficientnet_v2_s_best.onnx";

    private static final String MODEL_DATA_RESOURCE =
            "models/efficientnet_v2_s_best.onnx.data";

    private static final String CLASSES_RESOURCE =
            "models/classes.json";


    private OrtEnvironment ortEnvironment;

    private OrtSession ortSession;

    private String modelInputName;

    private List<String> classNames = new ArrayList<>();

    private int imageSize = 224;

    private float[] normalizationMean = {
            0.485f,
            0.456f,
            0.406f
    };

    private float[] normalizationStd = {
            0.229f,
            0.224f,
            0.225f
    };


    /**
     * Loads the local ONNX model when the Spring service starts.
     *
     * The ONNX model uses an external .onnx.data file, so both files are
     * copied together to a temporary directory before creating the
     * ONNX Runtime session.
     */
    @PostConstruct
    public void initializeOnnxModel() {

        try {

            System.out.println(
                    "===================================================="
            );
            System.out.println(
                    "Initializing AgriNex local crop disease AI..."
            );

            /*
             * Load classes.json first.
             */
            loadModelConfiguration();

            /*
             * Create a temporary model directory.
             *
             * This is important because the model contains external data:
             *
             * efficientnet_v2_s_best.onnx
             * efficientnet_v2_s_best.onnx.data
             *
             * ONNX Runtime needs both files available on the filesystem.
             */
            Path modelDirectory = Path.of(
                    System.getProperty("java.io.tmpdir"),
                    "agrinex-crop-disease-model"
            );

            Files.createDirectories(modelDirectory);

            Path modelPath =
                    modelDirectory.resolve(
                            "efficientnet_v2_s_best.onnx"
                    );

            Path modelDataPath =
                    modelDirectory.resolve(
                            "efficientnet_v2_s_best.onnx.data"
                    );

            copyResourceToFile(
                    MODEL_RESOURCE,
                    modelPath
            );

            copyResourceToFile(
                    MODEL_DATA_RESOURCE,
                    modelDataPath
            );

            /*
             * Create ONNX Runtime environment.
             */
            ortEnvironment = OrtEnvironment.getEnvironment();

            /*
             * Create ONNX session.
             *
             * The .onnx and .onnx.data files are in the same directory.
             */
            ortSession = ortEnvironment.createSession(
                    modelPath.toString(),
                    new OrtSession.SessionOptions()
            );

            /*
             * Do not assume the ONNX input name.
             * Read it directly from the model.
             */
            modelInputName =
                    ortSession
                            .getInputInfo()
                            .keySet()
                            .iterator()
                            .next();

            System.out.println(
                    "Crop disease model loaded successfully."
            );

            System.out.println(
                    "Model input name: " + modelInputName
            );

            System.out.println(
                    "Image size: " + imageSize + "x" + imageSize
            );

            System.out.println(
                    "Number of classes: " + classNames.size()
            );

            System.out.println(
                    "===================================================="
            );

        } catch (Exception ex) {

            System.err.println(
                    "===================================================="
            );

            System.err.println(
                    "FAILED TO INITIALIZE CROP DISEASE ONNX MODEL"
            );

            System.err.println(
                    "Reason: " + safeMessage(ex)
            );

            System.err.println(
                    "===================================================="
            );

            /*
             * Do not silently allow the application to run as if the
             * AI model were available.
             */
            throw new IllegalStateException(
                    "Unable to initialize AgriNex crop disease ONNX model.",
                    ex
            );
        }
    }


    /**
     * Loads model configuration from classes.json.
     *
     * Current classes.json structure:
     *
     * {
     *   "model_name": "...",
     *   "image_size": 224,
     *   "num_classes": 38,
     *   "classes": [...],
     *   "normalisation": {
     *       "mean": [...],
     *       "std": [...]
     *   }
     * }
     */
    private void loadModelConfiguration()
            throws IOException {

        ClassPathResource resource =
                new ClassPathResource(CLASSES_RESOURCE);

        if (!resource.exists()) {

            throw new IOException(
                    "Missing model configuration: "
                            + CLASSES_RESOURCE
            );
        }

        try (InputStream inputStream =
                     resource.getInputStream()) {

            JsonNode root =
                    objectMapper.readTree(inputStream);

            /*
             * Image size
             */
            if (root.has("image_size")) {

                imageSize =
                        root.get("image_size").asInt(224);
            }

            /*
             * Classes
             */
            JsonNode classesNode =
                    root.get("classes");

            if (classesNode == null
                    || !classesNode.isArray()) {

                throw new IOException(
                        "classes.json does not contain a valid 'classes' array."
                );
            }

            classNames.clear();

            for (JsonNode classNode : classesNode) {

                if (classNode.isTextual()) {

                    classNames.add(
                            classNode.asText()
                    );
                }
            }

            if (classNames.isEmpty()) {

                throw new IOException(
                        "No classes were found in classes.json."
                );
            }

            /*
             * Normalisation mean
             */
            JsonNode normalisation =
                    root.get("normalisation");

            if (normalisation != null) {

                JsonNode mean =
                        normalisation.get("mean");

                JsonNode std =
                        normalisation.get("std");

                if (mean != null && mean.isArray()
                        && mean.size() >= 3) {

                    normalizationMean =
                            new float[]{
                                    (float) mean.get(0).asDouble(),
                                    (float) mean.get(1).asDouble(),
                                    (float) mean.get(2).asDouble()
                            };
                }

                if (std != null && std.isArray()
                        && std.size() >= 3) {

                    normalizationStd =
                            new float[]{
                                    (float) std.get(0).asDouble(),
                                    (float) std.get(1).asDouble(),
                                    (float) std.get(2).asDouble()
                            };
                }
            }

            System.out.println(
                    "Loaded " + classNames.size()
                            + " crop disease classes."
            );
        }
    }


    /**
     * Copies a model resource from the application classpath to a real
     * filesystem path.
     */
    private void copyResourceToFile(
            String resourcePath,
            Path destination
    ) throws IOException {

        ClassPathResource resource =
                new ClassPathResource(resourcePath);

        if (!resource.exists()) {

            throw new IOException(
                    "Missing model resource: "
                            + resourcePath
            );
        }

        try (InputStream inputStream =
                     resource.getInputStream()) {

            Files.copy(
                    inputStream,
                    destination,
                    StandardCopyOption.REPLACE_EXISTING
            );
        }

        if (!Files.exists(destination)
                || Files.size(destination) == 0) {

            throw new IOException(
                    "Model resource was copied incorrectly: "
                            + destination
            );
        }
    }


    /**
     * Existing Agrio Disease Risk API.
     *
     * This method is intentionally kept unchanged so the existing
     * risk functionality is not broken.
     */
    public AgrioRiskResponse getDiseaseRisk(
            Long userId,
            String language
    ) {

        validateConfiguration();

        Farm farm =
                farmService.getPrimaryFarm(userId);

        if (farm == null) {

            throw new ResponseStatusException(
                    NOT_FOUND,
                    "No primary farm found for the logged-in farmer."
            );
        }

        if (farm.getPrimaryCrop() == null
                || farm.getPrimaryCrop().isBlank()) {

            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Primary crop is not configured for this farm."
            );
        }

        if (farm.getLatitude() == null
                || farm.getLongitude() == null) {

            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Farm latitude and longitude are required for Agrio risk analysis."
            );
        }

        String lang =
                normalizeLanguage(language);

        Map<String, Object> location =
                new HashMap<>();

        location.put(
                "lat",
                farm.getLatitude()
        );

        location.put(
                "lon",
                farm.getLongitude()
        );

        Map<String, Object> requestBody =
                new HashMap<>();

        requestBody.put(
                "crop",
                farm.getPrimaryCrop()
        );

        requestBody.put(
                "location",
                location
        );

        requestBody.put(
                "lang",
                lang
        );

        try {

            WebClient client =
                    buildClient();

            JsonNode response =
                    client
                            .post()
                            .uri(uriBuilder -> uriBuilder
                                    .path("/disease-risk")
                                    .queryParam("key", apiKey)
                                    .build())
                            .contentType(
                                    MediaType.APPLICATION_JSON
                            )
                            .bodyValue(requestBody)
                            .retrieve()
                            .bodyToMono(JsonNode.class)
                            .block();

            if (response == null
                    || response.isNull()) {

                throw new ResponseStatusException(
                        BAD_GATEWAY,
                        "Agrio returned an empty disease-risk response."
                );
            }

            return objectMapper.treeToValue(
                    response,
                    AgrioRiskResponse.class
            );

        } catch (ResponseStatusException ex) {

            throw ex;

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Agrio disease-risk request failed: "
                            + safeMessage(ex),
                    ex
            );
        }
    }


    /**
     * Performs crop disease diagnosis using the local ONNX model.
     *
     * IMPORTANT:
     *
     * This method no longer calls the paid Agrio Diagnose API.
     *
     * Flow:
     *
     * Uploaded image
     *      ↓
     * RGB
     *      ↓
     * 224 x 224
     *      ↓
     * /255
     *      ↓
     * ImageNet normalization
     *      ↓
     * NCHW Float32 tensor
     *      ↓
     * EfficientNetV2-S ONNX
     *      ↓
     * Softmax
     *      ↓
     * Top predictions
     */
    public AgrioDiagnosisResponse diagnoseImage(
            Long userId,
            byte[] imageBytes,
            String originalFilename,
            String cropHint
    ) {

        /*
         * Validate image.
         */
        if (imageBytes == null
                || imageBytes.length == 0) {

            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Image file is empty."
            );
        }

        /*
         * Keep the existing 32 MB upload limit.
         */
        if (imageBytes.length
                > 32 * 1024 * 1024) {

            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Image size must not exceed 32 MB."
            );
        }

        /*
         * Verify that the logged-in farmer has a primary farm.
         *
         * This keeps the existing security/business flow.
         */
        Farm farm =
                farmService.getPrimaryFarm(userId);

        if (farm == null) {

            throw new ResponseStatusException(
                    NOT_FOUND,
                    "No primary farm found for the logged-in farmer."
            );
        }

        /*
         * Make sure the ONNX model was initialized.
         */
        if (ortSession == null
                || ortEnvironment == null
                || modelInputName == null) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Crop disease AI model is not available."
            );
        }

        try {

            /*
             * Convert uploaded bytes into BufferedImage.
             */
            BufferedImage originalImage =
                    ImageIO.read(
                            new ByteArrayInputStream(
                                    imageBytes
                            )
                    );

            if (originalImage == null) {

                throw new ResponseStatusException(
                        BAD_REQUEST,
                        "The uploaded file is not a valid image."
                );
            }

            /*
             * Preprocess image exactly according to the model:
             *
             * RGB
             * 224 x 224
             * pixel / 255
             * ImageNet mean/std
             * NCHW
             * float32
             */
            float[][][][] inputTensor =
                    preprocessImage(originalImage);


            /*
             * Create ONNX tensor.
             */
            try (OnnxTensor tensor =
                         OnnxTensor.createTensor(
                                 ortEnvironment,
                                 inputTensor
                         )) {

                /*
                 * Run inference.
                 */
                try (OrtSession.Result result =
                             ortSession.run(
                                     Map.of(
                                             modelInputName,
                                             tensor
                                     )
                             )) {

                    if (result == null
                            || result.size() == 0) {

                        throw new ResponseStatusException(
                                BAD_GATEWAY,
                                "Crop disease AI returned no prediction."
                        );
                    }

                    /*
                     * The model returns:
                     *
                     * [1, 38]
                     *
                     * Therefore the Java value is normally:
                     *
                     * float[][]
                     */
                    Object outputValue =
                            result
                                    .get(0)
                                    .getValue();

                    float[] logits =
                            extractLogits(outputValue);


                    /*
                     * Convert logits to probabilities.
                     */
                    double[] probabilities =
                            softmax(logits);


                    /*
                     * Build top predictions.
                     */
                    List<Integer> indexes =
                            new ArrayList<>();

                    for (int i = 0;
                         i < probabilities.length;
                         i++) {

                        indexes.add(i);
                    }

                    indexes.sort(
                            Comparator.comparingDouble(
                                    (Integer index) ->
                                            probabilities[index]
                            ).reversed()
                    );


                    /*
                     * Maximum five predictions.
                     */
                    int topCount =
                            Math.min(
                                    5,
                                    indexes.size()
                            );

                    List<AgrioDiagnosisResponse.Prediction>
                            predictions =
                            new ArrayList<>();


                    for (int rank = 0;
                         rank < topCount;
                         rank++) {

                        int classIndex =
                                indexes.get(rank);

                        if (classIndex
                                < 0
                                || classIndex
                                >= classNames.size()) {

                            continue;
                        }

                        String rawClass =
                                classNames.get(
                                        classIndex
                                );

                        CropDiseaseInfo info =
                                parseClassName(
                                        rawClass
                                );

                        predictions.add(
                                new AgrioDiagnosisResponse.Prediction(
                                        rawClass,
                                        probabilities[classIndex],
                                        info.disease(),
                                        info.crop()
                                )
                        );
                    }


                    /*
                     * The first result is the highest probability.
                     */
                    int topIndex =
                            indexes.get(0);

                    String topClass =
                            classNames.get(
                                    topIndex
                            );

                    CropDiseaseInfo topInfo =
                            parseClassName(
                                    topClass
                            );

                    double topConfidence =
                            probabilities[topIndex];


                    /*
                     * Return the existing DTO.
                     *
                     * This means the frontend does not need a new
                     * response structure.
                     */
                    return new AgrioDiagnosisResponse(
                            topInfo.crop(),
                            topConfidence,
                            predictions
                    );
                }
            }

        } catch (ResponseStatusException ex) {

            throw ex;

        } catch (OrtException ex) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Crop disease ONNX inference failed: "
                            + safeMessage(ex),
                    ex
            );

        } catch (IOException ex) {

            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Unable to read the uploaded image: "
                            + safeMessage(ex),
                    ex
            );

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Crop disease AI diagnosis failed: "
                            + safeMessage(ex),
                    ex
            );
        }
    }


    /**
     * Prepares the image for EfficientNetV2-S.
     *
     * Model requirements from classes.json:
     *
     * image_size = 224
     *
     * mean =
     * [0.485, 0.456, 0.406]
     *
     * std =
     * [0.229, 0.224, 0.225]
     *
     * Tensor:
     * [1, 3, 224, 224]
     */
    private float[][][][] preprocessImage(
            BufferedImage originalImage
    ) {

        /*
         * Convert to RGB image.
         */
        BufferedImage rgbImage =
                new BufferedImage(
                        originalImage.getWidth(),
                        originalImage.getHeight(),
                        BufferedImage.TYPE_INT_RGB
                );

        Graphics2D rgbGraphics =
                rgbImage.createGraphics();

        try {

            rgbGraphics.drawImage(
                    originalImage,
                    0,
                    0,
                    null
            );

        } finally {

            rgbGraphics.dispose();
        }


        /*
         * Resize to the model input size.
         */
        BufferedImage resized =
                new BufferedImage(
                        imageSize,
                        imageSize,
                        BufferedImage.TYPE_INT_RGB
                );

        Graphics2D graphics =
                resized.createGraphics();

        try {

            graphics.setRenderingHint(
                    RenderingHints.KEY_INTERPOLATION,
                    RenderingHints.VALUE_INTERPOLATION_BILINEAR
            );

            graphics.setRenderingHint(
                    RenderingHints.KEY_RENDERING,
                    RenderingHints.VALUE_RENDER_QUALITY
            );

            graphics.drawImage(
                    rgbImage,
                    0,
                    0,
                    imageSize,
                    imageSize,
                    null
            );

        } finally {

            graphics.dispose();
        }


        /*
         * NCHW tensor:
         *
         * [batch][channel][height][width]
         */
        float[][][][] tensor =
                new float[
                        1
                ][
                        3
                ][
                        imageSize
                ][
                        imageSize
                ];


        /*
         * Fill RGB channels.
         */
        for (int y = 0;
             y < imageSize;
             y++) {

            for (int x = 0;
                 x < imageSize;
                 x++) {

                int rgb =
                        resized.getRGB(
                                x,
                                y
                        );

                int red =
                        (rgb >> 16) & 0xFF;

                int green =
                        (rgb >> 8) & 0xFF;

                int blue =
                        rgb & 0xFF;


                /*
                 * Convert:
                 *
                 * 0..255
                 *      ↓
                 * 0..1
                 *      ↓
                 * ImageNet normalization
                 */
                float redValue =
                        (red / 255.0f
                                - normalizationMean[0])
                                / normalizationStd[0];

                float greenValue =
                        (green / 255.0f
                                - normalizationMean[1])
                                / normalizationStd[1];

                float blueValue =
                        (blue / 255.0f
                                - normalizationMean[2])
                                / normalizationStd[2];


                tensor[0][0][y][x] =
                        redValue;

                tensor[0][1][y][x] =
                        greenValue;

                tensor[0][2][y][x] =
                        blueValue;
            }
        }

        return tensor;
    }


    /**
     * Extracts [1][N] model output into [N].
     */
    private float[] extractLogits(
            Object outputValue
    ) {

        if (outputValue instanceof float[][]) {

            float[][] output =
                    (float[][]) outputValue;

            if (output.length == 0
                    || output[0] == null) {

                throw new ResponseStatusException(
                        BAD_GATEWAY,
                        "Crop disease AI returned an empty prediction."
                );
            }

            return output[0];
        }


        /*
         * Some ONNX Runtime configurations may expose
         * a FloatBuffer.
         */
        if (outputValue instanceof FloatBuffer) {

            FloatBuffer buffer =
                    ((FloatBuffer) outputValue).duplicate();

            float[] values =
                    new float[buffer.remaining()];

            buffer.get(values);

            return values;
        }


        throw new ResponseStatusException(
                BAD_GATEWAY,
                "Unsupported ONNX model output format: "
                        + outputValue.getClass().getName()
        );
    }


    /**
     * Stable softmax implementation.
     */
    private double[] softmax(
            float[] logits
    ) {

        if (logits == null
                || logits.length == 0) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Crop disease AI returned empty logits."
            );
        }

        double max =
                Arrays.stream(
                        logits
                )
                        .mapToDouble(
                                value -> value
                        )
                        .max()
                        .orElse(0.0);


        double[] probabilities =
                new double[logits.length];

        double sum = 0.0;


        for (int i = 0;
             i < logits.length;
             i++) {

            double exponent =
                    Math.exp(
                            logits[i] - max
                    );

            probabilities[i] =
                    exponent;

            sum += exponent;
        }


        if (sum == 0.0) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Unable to calculate AI prediction probability."
            );
        }


        for (int i = 0;
             i < probabilities.length;
             i++) {

            probabilities[i] =
                    probabilities[i] / sum;
        }

        return probabilities;
    }


    /**
     * Converts the PlantVillage class name into readable crop/disease
     * information.
     *
     * Example:
     *
     * Tomato___Late_blight
     *
     * becomes:
     *
     * Crop    = Tomato
     * Disease = Late blight
     */
    private CropDiseaseInfo parseClassName(
            String rawClass
    ) {

        if (rawClass == null
                || rawClass.isBlank()) {

            return new CropDiseaseInfo(
                    "Unknown",
                    "Unknown"
            );
        }


        String[] parts =
                rawClass.split(
                        "___",
                        2
                );


        String crop =
                parts.length > 0
                        ? parts[0]
                        : "Unknown";


        String disease =
                parts.length > 1
                        ? parts[1]
                        : "Unknown";


        crop =
                formatCropName(crop);

        disease =
                formatDiseaseName(disease);


        return new CropDiseaseInfo(
                crop,
                disease
        );
    }


    /**
     * Makes crop names readable.
     */
    private String formatCropName(
            String value
    ) {

        if (value == null
                || value.isBlank()) {

            return "Unknown";
        }

        String result =
                value
                        .replace("_", " ")
                        .replace(",", ", ");

        /*
         * Avoid duplicate spaces.
         */
        result =
                result.replaceAll(
                        "\\s+",
                        " "
                ).trim();

        /*
         * PlantVillage uses:
         *
         * Corn (maize)
         *
         * Keep the crop wording readable.
         */
        if (result.equalsIgnoreCase(
                "Corn (maize)"
        )) {

            return "Corn (Maize)";
        }

        if (result.equalsIgnoreCase(
                "Pepper, bell"
        )) {

            return "Bell Pepper";
        }

        if (result.equalsIgnoreCase(
                "Cherry (including sour)"
        )) {

            return "Cherry";
        }

        return capitalizeFirstLetter(
                result
        );
    }


    /**
     * Makes disease names readable.
     */
    private String formatDiseaseName(
            String value
    ) {

        if (value == null
                || value.isBlank()) {

            return "Unknown";
        }

        String result =
                value
                        .replace("_", " ")
                        .replace("  ", " ")
                        .trim();

        if (result.equalsIgnoreCase(
                "healthy"
        )) {

            return "Healthy";
        }

        /*
         * Preserve important disease names while
         * making the first character readable.
         */
        return capitalizeFirstLetter(
                result
        );
    }


    /**
     * Capitalizes the first character only.
     */
    private String capitalizeFirstLetter(
            String value
    ) {

        if (value == null
                || value.isBlank()) {

            return value;
        }

        return Character.toUpperCase(
                value.charAt(0)
        ) + value.substring(1);
    }


    /**
     * Existing WebClient creation for the remaining
     * Agrio Disease Risk endpoint.
     */
    private WebClient buildClient() {

        String normalizedBaseUrl =
                normalizeBaseUrl();

        return webClientBuilder
                .baseUrl(normalizedBaseUrl)
                .build();
    }


    /**
     * Validates Agrio configuration for the
     * remaining disease-risk endpoint.
     *
     * NOTE:
     *
     * diagnoseImage() does NOT call this method.
     * Therefore the local ONNX image diagnosis does
     * not require AGRIO_API_KEY.
     */
    private void validateConfiguration() {

        if (apiKey == null
                || apiKey.isBlank()) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Agrio API key is not configured. "
                            + "Set AGRIO_API_KEY in the Core Service environment."
            );
        }

        if (baseUrl == null
                || baseUrl.isBlank()) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Agrio API base URL is not configured."
            );
        }
    }


    /**
     * Normalizes the Agrio base URL.
     */
    private String normalizeBaseUrl() {

        String value =
                baseUrl.trim();

        while (value.endsWith("/")) {

            value =
                    value.substring(
                            0,
                            value.length() - 1
                    );
        }

        if (!value.endsWith("/v1")) {

            value =
                    value + "/v1";
        }

        return value;
    }


    /**
     * Normalizes language.
     */
    private String normalizeLanguage(
            String language
    ) {

        if (language == null
                || language.isBlank()) {

            return "en";
        }

        return language.trim();
    }


    /**
     * Prevents null/empty exception messages.
     */
    private String safeMessage(
            Exception ex
    ) {

        if (ex == null) {

            return "Unknown error";
        }

        if (ex.getMessage() == null
                || ex.getMessage().isBlank()) {

            return ex.getClass()
                    .getSimpleName();
        }

        return ex.getMessage();
    }


    /**
     * Internal crop/disease representation.
     */
    private record CropDiseaseInfo(
            String crop,
            String disease
    ) {
    }
}