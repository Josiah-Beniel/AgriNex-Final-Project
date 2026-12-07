package com.agrinex.coreservice.twin;

import com.agrinex.coreservice.common.exception.BadRequestException;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@Service
public class CropKnowledgeService {

    /*
     * ============================================================
     * AGRINEX CROP KNOWLEDGE SERVICE
     *
     * PURPOSE
     * ------------------------------------------------------------
     * This service provides deterministic agricultural reference
     * data for the Digital Twin / Next Crop requirement calculator.
     *
     * IMPORTANT
     * ------------------------------------------------------------
     * These values are NOT ML yield predictions.
     * These values are NOT profit predictions.
     * These values are NOT guaranteed farm-specific recommendations.
     *
     * The requirement calculation is:
     *
     *     acres -> hectares
     *     hectares x reference requirement per hectare
     *
     * Actual requirement can vary according to:
     * - variety
     * - seed size
     * - planting method
     * - spacing
     * - irrigation
     * - soil
     * - local agricultural recommendation
     *
     * 1 hectare = 2.47105 acres
     * ============================================================
     */

    private static final double ACRES_PER_HECTARE = 2.47105;

    private static final Map<String, CropData> CROPS =
            createCropData();

    /**
     * Create the crop knowledge table.
     *
     * The reference rate is intentionally a single calculator
     * value because the current CropData model contains one
     * referenceRatePerHectare field.
     *
     * Where an official source gives a range, the stored value is
     * a representative midpoint/reference value and the source
     * field explains the original range.
     */
    private static Map<String, CropData> createCropData() {

        Map<String, CropData> data =
                new LinkedHashMap<>();

        /*
         * ========================================================
         * PADDY
         * ========================================================
         *
         * TNAU documents different seed rates depending on the
         * establishment method.
         *
         * For Tamil Nadu direct dry seeding:
         * 75 kg/ha.
         *
         * Therefore this calculator uses 75 kg/ha as the reference
         * for the general Next Crop calculation.
         */
        data.put(
                "Paddy",
                new CropData(
                        "Paddy",
                        "kg",
                        75.0,
                        0.0,
                        120,
                        "Seed",
                        "TNAU Paddy Crop Stand Establishment: 75 kg/ha for direct dry seeding"
                )
        );

        /*
         * ========================================================
         * WHEAT
         * ========================================================
         *
         * TNAU crop production guidance:
         * Seed rate = 100 kg/ha.
         */
        data.put(
                "Wheat",
                new CropData(
                        "Wheat",
                        "kg",
                        100.0,
                        0.0,
                        120,
                        "Seed",
                        "TNAU Wheat Crop Production: 100 kg/ha"
                )
        );

        /*
         * ========================================================
         * MAIZE
         * ========================================================
         *
         * ICAR Kharif Agro-Advisory 2025:
         * approximately 18-22.5 kg/ha depending on seed size.
         *
         * Midpoint:
         * (18 + 22.5) / 2 = 20.25 kg/ha
         *
         * This is a calculator reference, not a universal rate.
         */
        data.put(
                "Maize",
                new CropData(
                        "Maize",
                        "kg",
                        20.25,
                        0.0,
                        110,
                        "Seed",
                        "ICAR Kharif Agro-Advisory 2025: 18-22.5 kg/ha; 20.25 kg/ha used as calculator reference"
                )
        );

        /*
         * ========================================================
         * COTTON
         * ========================================================
         *
         * TNAU/ICAR agricultural statistics report different
         * rates according to cotton type.
         *
         * Bt cotton:
         * approximately 1.5-2.25 kg/ha.
         *
         * Midpoint:
         * 1.875 kg/ha
         *
         * This reference is specifically closer to Bt cotton and
         * should not be treated as a universal rate for all cotton.
         */
        data.put(
                "Cotton",
                new CropData(
                        "Cotton",
                        "kg",
                        1.875,
                        0.0,
                        160,
                        "Seed",
                        "ICAR/TNAU agricultural statistics: Bt cotton 1.5-2.25 kg/ha; 1.875 kg/ha used as calculator reference"
                )
        );

        /*
         * ========================================================
         * SUGARCANE
         * ========================================================
         *
         * Sugarcane is not normally measured like grain seed.
         *
         * TNAU recommends:
         * 75,000 two-budded setts/ha.
         *
         * Therefore the requirement unit is "setts".
         *
         * The user-entered Next Crop price should therefore be
         * interpreted as price per planting sett if this crop is
         * selected.
         */
        data.put(
                "Sugarcane",
                new CropData(
                        "Sugarcane",
                        "setts",
                        75000.0,
                        0.0,
                        365,
                        "Planting material",
                        "TNAU Sugarcane Crop Production: 75,000 two-budded setts/ha"
                )
        );

        /*
         * ========================================================
         * GROUNDNUT
         * ========================================================
         *
         * TNAU documents:
         * 125 kg/ha of kernels,
         * with higher rates for bold-seeded varieties.
         *
         * We use 125 kg/ha as the base reference.
         */
        data.put(
                "Groundnut",
                new CropData(
                        "Groundnut",
                        "kg",
                        125.0,
                        0.0,
                        120,
                        "Seed",
                        "TNAU Groundnut Crop Production: 125 kg/ha of kernels; higher rate may be needed for bold-seeded varieties"
                )
        );

        /*
         * ========================================================
         * MANGO
         * ========================================================
         *
         * Mango is a perennial horticultural crop.
         * It should NOT be treated as a kg/ha seed crop.
         *
         * TNAU:
         * High-density planting = 5m x 5m
         * = 400 plants/ha.
         *
         * Conventional spacing varies between 7-10 m.
         *
         * We use 400 plants/ha only as a clearly identified
         * high-density planting reference.
         */
        data.put(
                "Mango",
                new CropData(
                        "Mango",
                        "plants",
                        400.0,
                        0.0,
                        365,
                        "Planting plants",
                        "TNAU Mango Crop Production: high-density planting at 5m x 5m = 400 plants/ha"
                )
        );

        /*
         * ========================================================
         * BANANA
         * ========================================================
         *
         * Banana is propagated using suckers/tissue-culture plants.
         *
         * TNAU gives several planting densities:
         *
         * Dwarf Cavendish: about 4440 plants/ha
         * Robusta/Nendran: about 3080 plants/ha
         * Several varieties: about 2260 plants/ha
         *
         * Because the current request does not ask for variety,
         * 3080 plants/ha is used as a general calculator reference.
         *
         * This is NOT a universal rate for every banana variety.
         */
        data.put(
                "Banana",
                new CropData(
                        "Banana",
                        "plants",
                        3080.0,
                        0.0,
                        365,
                        "Planting material",
                        "TNAU Banana Crop Production: Robusta/Nendran reference = 3080 plants/ha; density varies by variety"
                )
        );

        /*
         * ========================================================
         * TOMATO
         * ========================================================
         *
         * TNAU hybrid tomato guidance:
         * approximately 150 g seed/ha.
         *
         * Converted to kg:
         * 0.15 kg/ha.
         */
        data.put(
                "Tomato",
                new CropData(
                        "Tomato",
                        "kg",
                        0.15,
                        0.0,
                        120,
                        "Seed",
                        "TNAU ICT-AAS Tomato: about 150 g seed/ha for hybrid tomato"
                )
        );

        /*
         * ========================================================
         * ONION
         * ========================================================
         *
         * TNAU Bellary/common onion guidance gives seed rates
         * around 7.5-10 kg/ha depending on the source and nursery
         * system.
         *
         * We use 7.5 kg/ha as the calculator reference.
         *
         * This represents seed-based establishment, not bulb
         * planting.
         */
        data.put(
                "Onion",
                new CropData(
                        "Onion",
                        "kg",
                        7.5,
                        0.0,
                        110,
                        "Seed",
                        "TNAU Horticulture Crop Production Guide: approximately 7.5 kg seed/ha for common onion"
                )
        );

        /*
         * ========================================================
         * POTATO
         * ========================================================
         *
         * Potato is generally planted using seed tubers rather
         * than ordinary botanical seed.
         *
         * TNAU:
         * approximately 3000-3500 kg/ha of seed tubers.
         *
         * Midpoint:
         * 3250 kg/ha.
         */
        data.put(
                "Potato",
                new CropData(
                        "Potato",
                        "kg",
                        3250.0,
                        0.0,
                        100,
                        "Planting tubers",
                        "TNAU Potato Crop Production: 3000-3500 kg/ha seed tubers; 3250 kg/ha used as calculator reference"
                )
        );

        /*
         * ========================================================
         * CHILLI
         * ========================================================
         *
         * TNAU:
         * Varieties = 1.0 kg/ha
         * Hybrids = 0.2-0.25 kg/ha
         *
         * Because the current form does not ask whether the farmer
         * selected a variety or hybrid, 1.0 kg/ha is used as the
         * conservative variety reference.
         */
        data.put(
                "Chilli",
                new CropData(
                        "Chilli",
                        "kg",
                        1.0,
                        0.0,
                        150,
                        "Seed",
                        "TNAU Chilli Crop Production: varieties 1.0 kg/ha; hybrids 200-250 g/ha"
                )
        );

        /*
         * ========================================================
         * TURMERIC
         * ========================================================
         *
         * Turmeric uses seed rhizomes rather than ordinary seed.
         *
         * TNAU:
         * approximately 2000 kg/ha finger rhizomes.
         */
        data.put(
                "Turmeric",
                new CropData(
                        "Turmeric",
                        "kg",
                        2000.0,
                        0.0,
                        240,
                        "Seed rhizomes",
                        "TNAU Turmeric Crop Production: approximately 2000 kg/ha finger rhizomes"
                )
        );

        /*
         * ========================================================
         * COCONUT
         * ========================================================
         *
         * Coconut is a perennial plantation crop.
         *
         * TNAU Tamil Nadu recommendation:
         * 7.5m x 7.5m spacing
         * approximately 175 plants/ha.
         *
         * This is a planting-density calculation, not seed weight.
         */
        data.put(
                "Coconut",
                new CropData(
                        "Coconut",
                        "plants",
                        175.0,
                        0.0,
                        365,
                        "Planting seedlings",
                        "TNAU Coconut Spacing and Planting: 7.5m x 7.5m = 175 plants/ha"
                )
        );

        /*
         * ========================================================
         * MILLET
         * ========================================================
         *
         * The existing AgriNex UI uses the generic name "Millet".
         *
         * For a concrete agricultural reference, we use Finger
         * Millet / Ragi because TNAU provides a clear seed-rate
         * recommendation:
         *
         * 15-20 kg/ha.
         *
         * Midpoint:
         * 17.5 kg/ha.
         *
         * The UI should eventually rename this crop to "Ragi
         * (Finger Millet)" to remove ambiguity.
         */
        data.put(
                "Millet",
                new CropData(
                        "Millet",
                        "kg",
                        17.5,
                        0.0,
                        105,
                        "Seed",
                        "TNAU Finger Millet/Ragi: 15-20 kg/ha; 17.5 kg/ha used as calculator reference"
                )
        );

        return Map.copyOf(data);
    }

    /**
     * Return all supported crops.
     */
    public Map<String, CropData> getSupportedCrops() {
        return CROPS;
    }

    /**
     * Normalize a crop name.
     *
     * Example:
     *
     * "maize"  -> "Maize"
     * "MAIZE"  -> "Maize"
     * " Maize " -> "Maize"
     */
    public String normalizeCrop(String crop) {

        if (crop == null || crop.isBlank()) {
            throw new BadRequestException(
                    "Crop is required."
            );
        }

        String value =
                crop.trim();

        for (String supportedCrop : CROPS.keySet()) {

            if (supportedCrop.equalsIgnoreCase(value)) {
                return supportedCrop;
            }
        }

        throw new BadRequestException(
                "Unsupported crop: "
                        + crop
                        + ". Supported crops: "
                        + CROPS.keySet()
        );
    }

    /**
     * Get crop information.
     */
    public CropData getCropData(String crop) {

        String normalized =
                normalizeCrop(crop);

        CropData data =
                CROPS.get(normalized);

        if (data == null) {
            throw new BadRequestException(
                    "Crop information is unavailable for "
                            + normalized
            );
        }

        return data;
    }

    /**
     * Calculate required planting material.
     *
     * Formula:
     *
     *     hectares = acres / 2.47105
     *
     *     required quantity =
     *         hectares x reference rate per hectare
     *
     * This calculation is deterministic.
     *
     * It does NOT use machine learning.
     */
    public Requirement calculateRequirement(
            String crop,
            double acres
    ) {

        if (Double.isNaN(acres)
                || Double.isInfinite(acres)
                || acres <= 0) {

            throw new BadRequestException(
                    "Cultivation area must be greater than 0 acres."
            );
        }

        String normalizedCrop =
                normalizeCrop(crop);

        CropData data =
                CROPS.get(normalizedCrop);

        if (data == null) {
            throw new BadRequestException(
                    "Crop information is unavailable for "
                            + normalizedCrop
            );
        }

        double hectares =
                acres / ACRES_PER_HECTARE;

        double required =
                hectares
                        * data.referenceRatePerHectare();

        return new Requirement(
                normalizedCrop,
                round(hectares),
                data.unit(),
                round(required),
                data.inputType(),
                data.cropDurationDays(),
                data.source()
        );
    }

    /**
     * Round numerical values to two decimal places.
     */
    private double round(double value) {

        return Math.round(
                value * 100.0
        ) / 100.0;
    }

    /*
     * ============================================================
     * DATA RECORDS
     * ============================================================
     */

    public record CropData(
            String crop,
            String unit,
            double referenceRatePerHectare,
            double referencePricePerUnit,
            int cropDurationDays,
            String inputType,
            String source
    ) {
    }

    public record Requirement(
            String crop,
            double areaHectares,
            String unit,
            double requiredQuantity,
            String inputType,
            int cropDurationDays,
            String source
    ) {
    }
}