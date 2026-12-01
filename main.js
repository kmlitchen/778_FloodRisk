// Katie Litchen GEOG 778 Prj
// Updated 01Dec2026

// original SVI feature layer url: "https://services3.arcgis.com/ZvidGQkLaDJxRSJ2/arcgis/rest/services/CDC_ATSDR_Social_Vulnerability_Index_2022_USA/FeatureServer/2", // edited for TX scope, field updates for customization

////////////////////

//** ESRI Settings:
//  esri.js modules needed: 
 require([
    // for api key:
    "esri/config",
    // for map elements, custom basemap
    "esri/Map", "esri/views/MapView", "esri/Basemap","esri/layers/VectorTileLayer", "esri/widgets/BasemapGallery/support/LocalBasemapsSource",
    // for esri widgets
    "esri/widgets/BasemapGallery", "esri/widgets/Expand", "esri/widgets/Locate", "esri/widgets/Search", "esri/widgets/Legend","esri/widgets/Home", "esri/widgets/LayerList", "esri/widgets/Fullscreen",
    // for esri layers
    "esri/layers/FeatureLayer","esri/layers/GroupLayer",
    // other modules
    "esri/core/reactiveUtils", "esri/renderers/ClassBreaksRenderer",
    ],
    // add all modules to fx - 
    function(esriConfig, Map, MapView, Basemap, vectorTileLayer, LocalBasemapsSource, BasemapGallery, Expand, Locate, Search, Legend, Home, LayerList, Fullscreen, FeatureLayer, GroupLayer, reactiveUtils, ClassBreaksRenderer,) {   
    
    // esri api key:
    esriConfig.apiKey = "AAPTxy8BH1VEsoebNVZXo8HurBvZ7IXFuSOhRBuDgv645DOBpnCJ2vtGJsSqd0m31lu7G8oTSCniq7WBlH5N3K2i5Kk1zQ90Yxo4NRi0pv9a9tVhNCaTXh4UYBVSuMTZ4n-VHPYlh3hbIHglPgtC4dS9xt9DvdwtH300t76D_qaoPY1hHx-ZWazuU7A71NQteoVL5YMZ3d0qyiM8FhAB_8wsn9Lfxg-Z0qlqMFoRqQ2XStDdlWe0dU69PsLBWTeob7thAT1_t2Pq0hM2"

    ////////////////////

//** Basic Map Elements: 
    // tile layer to hold custom basemap: topo-vector split w/ label sandwich <- code shell for creating basemap sandwich
    const topoBasemap = new Basemap({
    baseLayers: [new vectorTileLayer({portalItem: { id: "4089fb89a3314f67ac69528608c8c614"}})],
    referenceLayers: [new vectorTileLayer({portalItem: { id: "928cf35778b2424db914e501a3bfb5be"}})],
    thumbnailUrl: Basemap.fromId("topo-vector").thumbnailUrl,
    title: "Topographic",
    });

    // map element: 
    const map = new Map({basemap: topoBasemap}); // replaces topo-vector w/ custom tile layer for label sandwich
        
    // map view + properties:
    const defaultPadding = 20; // used later for side panel settings

    const view = new MapView({  
    map: map,
    center: [-95.36, 29.76], // Scaled to HTX
    zoom: 10,                 
    container: "Map", // div element
    padding: {left: defaultPadding}, // buffer for side-panel
    constraints: {minScale: 100, maxScale: 600000,}, // limiting max scale (instead of map extent) to keep focus around HTX
    });      
    
    ////////////////////

//** FEMA Flood Hazard Layer:
    // renderer - flood hazard feature layer 1 - color fill:
    const floodRendererColor = {
      type: "unique-value",
      field: "esri_symbology",
      defaultSymbol: null, //{ type: "simple-fill" }, // <- null vs simple fill removes "other" from legend
      uniqueValueInfos: [{
        value: "Regulatory Floodway",
        symbol: {
            type: "simple-fill",
            color: "#034e7b",
            outline: null // remove polygon outline
        }
        },{
        value: "1% Annual Chance Flood Hazard",
        symbol: {
            type: "simple-fill",
            color: "#3690c0",
            outline: null // remove polygon outline
        }
        },{
        value: "0.2% Annual Chance Flood Hazard",
        symbol: {
            type: "simple-fill",
            color: "#74a9cf",
            outline: null // remove polygon outline
        }
        },{
        value: "Area with Reduced Risk Due to Levee",
        symbol: {
            type: "simple-fill",
            color: "#034e7b",
            style: "diagonal-cross", // hashing (vs color) in this renderer b/c used for legend display
            outline: null // remove polygon outline
        }
        }]
      };

    // renderer - flood hazard feature layer 2 - hashing + color for levees:
    const floodRendererPattern = {
      type: "unique-value",
      field: "esri_symbology",
      defaultSymbol: null, // other values not rendered 
      uniqueValueInfos: [{
        value: "Area with Reduced Risk Due to Levee",
        symbol: {
            type: "simple-fill",
            color: "#a6bddb", // color for levee zones (to render w/ hashing from previous renderer)
            outline: null // remove polygon outline
        }
        }]
      };

    // flood hazard feature layer 1 - color fill:
    const floodLayerColor = new FeatureLayer({
    url: "https://services5.arcgis.com/7weheFjxuNkGGiZi/arcgis/rest/services/USA_Flood_Hazard_Areas_view/FeatureServer",
    renderer: floodRendererColor,
    minScale: 600000, // layer visible at any allowed zoom (inverse of "max scale" from MapView)
    opacity: 0.5, // default basemap labels show through <- ** see if labels can be separated and added back on top
    title: "", // removes sub-header from Legend ("USA Flood Hazard Areas")
    listMode: "hide", // removes child layer from layer toggle widget
    }); 

    // flood hazard feature layer 2 - color + hashing for levee zones:
    const floodLayerPattern = new FeatureLayer({ // all settings to match flood layer 1
    url: "https://services5.arcgis.com/7weheFjxuNkGGiZi/arcgis/rest/services/USA_Flood_Hazard_Areas_view/FeatureServer",
    renderer: floodRendererPattern,
    minScale: 600000, 
    opacity: 0.5, 
    title: "", 
    listMode: "hide", 
    legendEnabled: false, // removes extra legend item (legend only shows hashing, no color fill)
    }); 
    
    // combine into one flood layer:
    const floodLayer = new GroupLayer({
        title: "FEMA Flood Hazard Areas",
        visibilityMode: "independent", // sub-layers not shown, selectable for group layer
        layers: [floodLayerPattern, floodLayerColor],
        customDescription: "This layer displays the current flood zone boudaries determined by the Federal Emergency Management Agency (FEMA)"
    });

    ////////////////////

//** Demographic Feature Layer - Census Tracts, SVI: 
    //**Popups:
    //popup content - entire tract overview:
    const overallTractPopup = { // pop-ups to use "SVI" fields in feature layer to display N/A polygons 
    "title": "<b>{Tract}</b>", // census tract ID
    "content": "Total Population: <b>{E_TOTPOP}</b> people <br> Tract Size: <b>{AREA_SQMI}</b> square miles <br> Population Density: <b>{Density}</b> people per square mile <br><br> " + 
    "<b>Social Vulnerability Index (SVI):</b><br> Composite Percentile Ranking: <b>{Overall_SVI}</b><br><br>" +
    "<b>SVI Component (Theme) Rankings:</b> <br> Socioeconomic Status:<b> {SVI_1}</b><br> Household Characteristics:<b> {SVI_2} </b> <br> Racial & Ethnic Minority Status:<b> {SVI_3} </b><br> Housing Type & Transportation:<b> {SVI_4} </b><br>" +
    "<br> <i>Percentile ranking values range from 0 to 1 with higher values indicating greater vulnerability." +
    "<p><span style='font-size: x-small;'> <br> Data From the Centers for Disease Control and Prevention and Agency for Toxic Substances and Disease Registry 2022 Social Vulnerability Index. Percentile rankings based on national census results.</span></p>",
    fieldInfos: [ // format fields pulled from feature layer
    {fieldName: "Density", format: {places: 0, digitSeparator: true}}, // places: rounding precision, separator: commas in digits > 1000
    {fieldName: "E_TOTPOP", format: {digitSeparator: true}},
    {fieldName: "AREA_SQMI", format: {places:2}},
    {fieldName: "Overall_SVI", format: {places:2}},
    {fieldName: "SVI_1", format: {places:2}},
    {fieldName: "SVI_2", format: {places:2}},
    {fieldName: "SVI_3", format: {places:2}},
    {fieldName: "SVI_4", format: {places:2}},
    ],
    }; 

    //popup content - overall SVI score:
    const compositeSVIPopup = { // same template as "overall" w/o population details
    "title": "<b>{Tract}</b>", 
    "content": "<b>Social Vulnerability Index (SVI):</b><br> Composite SVI Score: <b>{Overall_SVI}</b><br><br>" +
    "<b>SVI Theme Component Scores:</b> <br> Socioeconomic Status:<b> {SVI_1}</b><br> Household Characteristics:<b> {SVI_2} </b> <br> Racial & Ethnic Minority Status:<b> {SVI_3} </b><br> Housing Type & Transportation:<b> {SVI_4} </b><br>" +
    "<br> <i>Percentile ranking values range from 0 to 1 with higher values indicating greater vulnerability." +
    "<p><span style='font-size: x-small;'><br> Data From the Centers for Disease Control and Prevention and Agency for Toxic Substances and Disease Registry 2022 Social Vulnerability Index. Percentile rankings based on national census results.</span></p>",
    fieldInfos: [ // format fields pulled from feature layer
    {fieldName: "Overall_SVI", format: {places:2}},
    {fieldName: "SVI_1", format: {places:2}},
    {fieldName: "SVI_2", format: {places:2}},
    {fieldName: "SVI_3", format: {places:2}},
    {fieldName: "SVI_4", format: {places:2}},
    ]
    };

    //popup content - SVI theme 1, socioeconomic:
    const theme1SVIPopup = { // same theme-specific pop-up template for themes 1,2,4
    "title": "<b>{Tract}</b>", 
    "content": " <b>Theme 1 - Socioeconomic Status: </b><br>SVI Percentile Ranking: <b>{SVI_1}</b><br><br>" +
    "<b>Detailed Demographics:</b> <br><i> Percentage of the population:</i>" +
    "<br> Living \u2265 150% below poverty level:<b> {expression/POV150}%</b> <br> Unemployed (age 16+):<b> {expression/UNEMP}%</b> <br> Spending \u2265 30% of income on housing:<b> {expression/HBURD}%</b> <br> Without high school diploma (age 25+):<b> {expression/NOHSDP}%</b> <br> Without health insurance:<b> {expression/UNINSUR}%</b><br>" +
    "<br> <i>Percentile ranking values range from 0 to 1 with higher values indicating greater vulnerability."+
    "<p><span style='font-size: x-small;'> <br> CDC/ATSDR 2022 SVI and U.S. Census variables from the 5-year American Community Survey (ACS). SVI percentile ranking based on national census results.</span></p>",
    expressionInfos: [ // define expressions for calculating from fields in feature layer
    {name: "POV150", expression: "Round(($feature.E_POV150 / $feature.E_TOTPOP) * 100, 1)"},
    {name: "UNEMP", expression: "Round(($feature.E_UNEMP / $feature.E_TOTPOP) * 100, 1)"},
    {name: "HBURD", expression: "Round(($feature.E_HBURD / $feature.E_TOTPOP) * 100, 1)"},
    {name: "NOHSDP", expression: "Round(($feature.E_NOHSDP / $feature.E_TOTPOP) * 100, 1)"},
    {name: "UNINSUR", expression: "Round(($feature.E_UNINSUR / $feature.E_TOTPOP) * 100, 1)"},
    ],
    fieldInfos: [{fieldName: "SVI_1", format: {places:2}},]
    };

    //popup content - SVI theme 2, household characteristics:
    const theme2SVIPopup = { // same theme-specific pop-up template for themes 1,2,4
    "title": "<b>{Tract}</b>", 
    "content": " <b>Theme 2 - Household Characteristics: </b><br>SVI Percentile Ranking: <b>{SVI_2}</b><br><br>" +
    "<b>Detailed Demographics:</b> <br><i> Percentage of the population:</i>" +
    "<br> Aged 65 & older:<b> {expression/AGE65}%</b> <br> Aged 17 & younger:<b> {expression/AGE17}%</b> <br> With a disability:<b> {expression/DISABL}%</b> <br> Single-parent households:<b> {expression/SNGPNT}%</b> <br> With limited English language proficiency:<b> {expression/LIMENG}%</b><br>" +
    "<br> <i>Percentile ranking values range from 0 to 1 with higher values indicating greater vulnerability."+
    "<p><span style='font-size: x-small;'> <br> CDC/ATSDR 2022 SVI and U.S. Census variables from the 5-year American Community Survey (ACS). SVI percentile ranking based on national census results.</span></p>",
    expressionInfos: [ // define expressions for calculating from fields in feature layer
    {name: "AGE65", expression: "Round(($feature.E_AGE65 / $feature.E_TOTPOP) * 100, 1)"},
    {name: "AGE17", expression: "Round(($feature.E_AGE17 / $feature.E_TOTPOP) * 100, 1)"},
    {name: "DISABL", expression: "Round(($feature.E_DISABL / $feature.E_TOTPOP) * 100, 1)"},
    {name: "SNGPNT", expression: "Round(($feature.E_SNGPNT / $feature.E_HH) * 100, 1)"},
    {name: "LIMENG", expression: "Round(($feature.E_LIMENG / $feature.E_TOTPOP) * 100, 1)"},
    ],
    fieldInfos: [{fieldName: "SVI_2", format: {places:2}},]
    };

    //popup content - SVI theme 3, race/ethnicity:
    const theme3SVIPopup = { // theme 3 has unique pop-up structure
    "title": "<b>{Tract}</b>", 
    "content": " <b>Theme 3 - Racial & Ethnic Minority Status: </b><br>SVI Percentile Ranking: <b>{SVI_3}</b><br><br>" +
    "<b>Detailed Demographics:</b> <br><i> Percentage of the population:</i>" +
    "<br> With racial/ethnic minority status:<b> {expression/MINRTY}%</b> <br>" +
    "<br> Racial and ethnic minority groups include: <i>Hispanic or Latino (of any race), Black and African American, American Indian and Alaska Native, Asian, Native Hawaiian and Other Pacific Islander. <br>"+
    "<br> <i>Percentile ranking values range from 0 to 1 with higher values indicating greater vulnerability."+
    "<p><span style='font-size: x-small;'> <br> CDC/ATSDR 2022 SVI and U.S. Census variables from the 5-year American Community Survey (ACS). SVI percentile ranking based on national census results.</span></p>",
    expressionInfos: [{name: "MINRTY", expression: "Round(($feature.E_MINRTY / $feature.E_TOTPOP) * 100, 1)"},],
    fieldInfos: [{fieldName: "SVI_3", format: {places:2}},]
    };

    //popup content - SVI theme 4, housing and transportation:
    const theme4SVIPopup = { // same theme-specific pop-up template for themes 1,2,4
    "title": "<b>{Tract}</b>", // census tract ID
    "content": " <b>Theme 4 - Housing Type & Transportation: </b><br>SVI Percentile Ranking: <b>{SVI_4}</b><br><br>" +
    "<b>Detailed Demographics:</b> <br><i> Percentage of the population:</i> <br> Living in in group quarters:<b> {expression/GROUPQ}%</b>"+ 
    "<br><br><i> Percentage of households:</i> <br> In structures with \u2265 10 units:<b> {expression/MUNIT}%</b> <br> In mobile homes:<b> {expression/MOBILE}%</b> <br> With more people than rooms:<b> {expression/CROWD}%</b> <br> With no vehicle available:<b> {expression/NOVEH}%</b><br>" +
    "<br> <i>Percentile ranking values range from 0 to 1 with higher values indicating greater vulnerability."+
    "<p><span style='font-size: x-small;'> <br> CDC/ATSDR 2022 SVI and U.S. Census variables from the 5-year American Community Survey (ACS). SVI percentile ranking based on national census results.</span></p>",
    expressionInfos: [ // define expressions for calculating from fields in feature layer
    {name: "GROUPQ", expression: "Round(($feature.E_GROUPQ / $feature.E_TOTPOP) * 100, 1)"},
    {name: "MUNIT", expression: "Round(($feature.E_MUNIT / $feature.E_HH) * 100, 1)"},
    {name: "MOBILE", expression: "Round(($feature.E_MOBILE / $feature.E_HH) * 100, 1)"},
    {name: "CROWD", expression: "Round(($feature.E_CROWD / $feature.E_HH) * 100, 1)"},
    {name: "NOVEH", expression: "Round(($feature.E_LIMENG / $feature.E_HH) * 100, 1)"},
    ],
    fieldInfos: [{fieldName: "SVI_4", format: {places:2}},]
    };

    //popup content - population density:
    const densityPopup = { //population density has unique pop-up structure
    "title": "<b>{Tract}</b>", 
    "content": "<b>Population Density:</b><br> <b>{Density}</b> people per square mile <br><br>" +
    "Total Population: <b>{E_TOTPOP}</b> people <br> Tract Size: <b>{AREA_SQMI}</b> square miles <br>"+ 
    "<p><span style='font-size: x-small;'> <br> <i> 2022 U.S. Census variables from the 5-year American Community Survey (ACS).</span></p>",
    fieldInfos: [ // format fields pulled from feature layer
    {fieldName: "Density", format: {places: 0, digitSeparator: true}}, // places: rounding precision, separator: commas in digits > 1000
    {fieldName: "E_TOTPOP", format: {digitSeparator: true}},
    {fieldName: "AREA_SQMI", format: {places:2}},
    ],
    };

    //**Renderers:
    // renderer - entire tract overview:
    const overallTractRenderer = {
    type: "simple",
    symbol: {
        type: "simple-fill",
        style: "none", // no polygon fill, just boarders
        outline: {           
            color: "#5e6163",   // transparent grey
            width: 0.7,           // for legend display; map width set in dynamic render,
        }}
    };

    // dynamic scaling for tract polygon outlines - entire tract overview:
    overallTractRenderer.visualVariables = [{
          type: "size",
          valueExpression: "$view.scale", // arcade expression
          target: "outline",
          stops: [
            { size: 1.5, value: 500 }, // allegedly arcade expression scales linearly between stops
            { size: 0.5, value: 50000 }, // +2 levels (i think)
            { size: 0.2, value: 300000 }, // +1 level
            { size: 0.0, value: 500000 }, // initial zoom (if layer toggled on, default is off)
          ],},
    ];

    // renderer - overall SVI score:
    const compositeSVIRenderer = new ClassBreaksRenderer({
    field: "RPL_THEMES", // <- keep field as the RPL theme here for N/A tracts to display correctly
        defaultSymbol: {type: "simple-fill", color: "#948c8c", outline: null,}, // default if null
        defaultLabel: "N/A",
        classBreakInfos: [
        {minValue: 0, maxValue: 0.2500, label: "Low (SVI \u2264 0.25)",
        symbol: { type: "simple-fill", color: "#fee5d9", outline: null, },},
        {minValue: 0.2501, maxValue: 0.5000, label: "Moderate (0.25 < SVI \u2264 0.50)",
        symbol: { type: "simple-fill", color: "#fcae91", outline: null, },},
        {minValue: 0.5001, maxValue: 0.7500, label: "Medium (0.50 < SVI \u2264 0.75)",
        symbol: { type: "simple-fill", color: "#fb6a4a", outline: null,},},
        {minValue: 0.7501, maxValue: 0.9000, label: "High (0.75 < SVI \u2264 0.90)",
        symbol: { type: "simple-fill", color: "#de2d26", outline: null, },},
        {minValue: 0.9001, maxValue: 1.0, label: "Very High (SVI > 0.90)",
        symbol: { type: "simple-fill", color: "#a50f15", outline: null, },}
        ]
    });

    // renderer - SVI theme 1, socioeconomic:
    const theme1SVIRenderer = new ClassBreaksRenderer({
    field: "RPL_THEME1", // <- keep field as the RPL theme for N/A tracts to display correctly
        defaultSymbol: {type: "simple-fill", color: "#948c8c", outline: null}, // default if null (-999)
        defaultLabel: "N/A",
        classBreakInfos: [
        {minValue: 0, maxValue: 0.2500, label: "Low (SVI \u2264 0.25)",
        symbol: { type: "simple-fill", color: "#edf8e9", outline: null, },},
        {minValue: 0.2501, maxValue: 0.5000, label: "Moderate (0.25 < SVI \u2264 0.50)",
        symbol: { type: "simple-fill", color: "#bae4b3", outline: null, },},
        {minValue: 0.5001, maxValue: 0.7500, label: "Medium (0.50 < SVI \u2264 0.75)",
        symbol: { type: "simple-fill", color: "#74c476", outline: null,},},
        {minValue: 0.7501, maxValue: 0.9000, label: "High (0.75 < SVI \u2264 0.90)",
        symbol: { type: "simple-fill", color: "#31a354", outline: null, },},
        {minValue: 0.9001, maxValue: 1.0, label: "Very High (SVI > 0.90)",
        symbol: { type: "simple-fill", color: "#006d2c", outline: null, },}
        ]
    });

    // renderer - SVI theme 2, household characteristics
    const theme2SVIRenderer = new ClassBreaksRenderer({
    field: "RPL_THEME2", // <- keep field as the RPL theme for N/A tracts to display correctly
        defaultSymbol: {type: "simple-fill", color: "#948c8c", outline: null}, // default if null (-999)
        defaultLabel: "N/A",
        classBreakInfos: [
        {minValue: 0, maxValue: 0.2500, label: "Low (SVI \u2264 0.25)",
        symbol: { type: "simple-fill", color: "#feedde", outline: null, },},
        {minValue: 0.2501, maxValue: 0.5000, label: "Moderate (0.25 < SVI \u2264 0.50)",
        symbol: { type: "simple-fill", color: "#fdbe85", outline: null, },},
        {minValue: 0.5001, maxValue: 0.7500, label: "Medium (0.50 < SVI \u2264 0.75)",
        symbol: { type: "simple-fill", color: "#fd8d3c", outline: null,},},
        {minValue: 0.7501, maxValue: 0.9000, label: "High (0.75 < SVI \u2264 0.90)",
        symbol: { type: "simple-fill", color: "#e6550d", outline: null, },},
        {minValue: 0.9001, maxValue: 1.0, label: "Very High (SVI > 0.90)",
        symbol: { type: "simple-fill", color: "#a63603", outline: null, },}
        ]
    });

    // renderer - SVI theme 3, race/ethnicity:
    const theme3SVIRenderer = new ClassBreaksRenderer({
    field: "RPL_THEME3", // <- keep field as the RPL theme for N/A tracts to display correctly
        defaultSymbol: {type: "simple-fill", color: "#948c8c", outline: null}, // default if null (-999)
        defaultLabel: "N/A",
        classBreakInfos: [
        {minValue: 0, maxValue: 0.2500, label: "Low (SVI \u2264 0.25)",
        symbol: { type: "simple-fill", color: "#f2f0f7", outline: null, },},
        {minValue: 0.2501, maxValue: 0.5000, label: "Moderate (0.25 < SVI \u2264 0.50)",
        symbol: { type: "simple-fill", color: "#cbc9e2", outline: null, },},
        {minValue: 0.5001, maxValue: 0.7500, label: "Medium (0.50 < SVI \u2264 0.75)",
        symbol: { type: "simple-fill", color: "#9e9ac8", outline: null,},},
        {minValue: 0.7501, maxValue: 0.9000, label: "High (0.75 < SVI \u2264 0.90)",
        symbol: { type: "simple-fill", color: "#756bb1", outline: null, },},
        {minValue: 0.9001, maxValue: 1.0, label: "Very High (SVI > 0.90)",
        symbol: { type: "simple-fill", color: "#54278f", outline: null, },}
        ]
    });

    // renderer - SVI theme 4, housing and transportation: 
    const theme4SVIRenderer = new ClassBreaksRenderer({ // grey to avoid blue on blue
    field: "RPL_THEME4", // <- keep field as the RPL theme for N/A tracts to display correctly
        defaultSymbol: {type: "simple-fill", color: "#ddc3c3", outline: null}, // default if null (-999)
        defaultLabel: "N/A",
        classBreakInfos: [
        {minValue: 0, maxValue: 0.2500, label: "Low (SVI \u2264 0.25)",
        symbol: { type: "simple-fill", color: "#f7f7f7", outline: null, },},
        {minValue: 0.2501, maxValue: 0.50, label: "Moderate (0.25 < SVI \u2264 0.50)",
        symbol: { type: "simple-fill", color: "#cccccc", outline: null, },},
        {minValue: 0.501, maxValue: 0.75, label: "Medium (0.50 < SVI \u2264 0.75)",
        symbol: { type: "simple-fill", color: "#969696", outline: null,},},
        {minValue: 0.75, maxValue: 0.90, label: "High (0.75 < SVI \u2264 0.90)",
        symbol: { type: "simple-fill", color: "#636363", outline: null, },},
        {minValue: 0.901, maxValue: 1.0, label: "Very High (SVI > 0.90)",
        symbol: { type: "simple-fill", color: "#252525", outline: null, },}
        ]
    });

    // renderer - population density:
    const densityRenderer = new ClassBreaksRenderer({
    field: "Density", // <- keep field as the RPL theme for N/A tracts to display correctly
        defaultSymbol: {type: "simple-fill", color: "#948c8c", outline: null}, // default if null (-999)
        defaultLabel: "N/A",
        classBreakInfos: [
        {minValue: 0, maxValue: 2000, label: "Low (Density \u2264 2,000)",
        symbol: { type: "simple-fill", color: "#fcc5c0", outline: null, },},
        {minValue: 2000.001, maxValue: 4000, label: "Moderate (2,000 < Density \u2264 4,000)",
        symbol: { type: "simple-fill", color: "#fa9fb5", outline: null, },},
        {minValue: 4000.001, maxValue: 6000, label: "Medium (4,000 < Density \u2264 6,000)",
        symbol: { type: "simple-fill", color: "#f768a1", outline: null,},},
        {minValue: 6000.001, maxValue: 8000, label: "High (6,000 < Density \u2264 8,000)",
        symbol: { type: "simple-fill", color: "#c51b8a", outline: null, },},
        {minValue: 8000.001, maxValue: 64000, label: "Very High (Density > 8,000)",
        symbol: { type: "simple-fill", color: "#7a0177", outline: null, },}
        ]
    });

    //** Feature Layers:
    // census tracts feature layer - tract overview, empty polygons:
    const overallTract = new FeatureLayer({
    url: "https://services.arcgis.com/HRPe58bUyBqyyiCt/arcgis/rest/services/SVI2022_US_tract__TX/FeatureServer", // created new hosted layer for edits
    renderer: overallTractRenderer,
    popupTemplate: overallTractPopup,
    //minScale: 300000 // appear after 1x zoom level //  <- n/a handled in dynamic render
    title: "Tract Boundaries & Overview",
    customDescription: "This layer displays boundary lines for US Census Tracts. " +
    "Selections made without a demograhic category (below) generate an overview summary for that tract"
    });

    // census tracts feature layer - overall SVI choropleth:
    const compositeSVI = new FeatureLayer({
    url: "https://services.arcgis.com/HRPe58bUyBqyyiCt/arcgis/rest/services/SVI2022_US_tract__TX/FeatureServer", // created new hosted layer for edits
    renderer: compositeSVIRenderer,
    popupTemplate: compositeSVIPopup,
    opacity: 0.3,
    title: "Composite SVI Score",
    visible: true, // layer is de-selected on-load
    customDescription: "Composite SVI represents the overall relative vulnerability of each tract based on 16 social factors, aggregated across the 4 thematic categories listed below",
    });

    // census tracts feature layer - theme 1 choropleth, socioeconomic:
    const theme1SVI = new FeatureLayer({
    url: "https://services.arcgis.com/HRPe58bUyBqyyiCt/arcgis/rest/services/SVI2022_US_tract__TX/FeatureServer", // created new hosted layer for edits
    renderer: theme1SVIRenderer,
    popupTemplate: theme1SVIPopup, 
    opacity: 0.3,
    title: "SVI Theme 1 - Socioeconomic Status",
    visible: false, // layer is de-selected on-load
    customDescription: "SVI Theme 1 ranks relative vulnerability of each tract based on 5 factors related to socioeconomic status "
    });

    // census tracts feature layer - theme 2 choropleth, household characteristics:
    const theme2SVI = new FeatureLayer({
    url: "https://services.arcgis.com/HRPe58bUyBqyyiCt/arcgis/rest/services/SVI2022_US_tract__TX/FeatureServer", // created new hosted layer for edits
    renderer: theme2SVIRenderer,
    popupTemplate: theme2SVIPopup,
    opacity: 0.3,
    title: "SVI Theme 2 - Household Characteristics",
    visible: false, // layer is de-selected on-load
    customDescription: "SVI Theme 2 ranks relative vulnerability of each tract based on 5 factors related to household characteristics "
    });

    // census tracts feature layer - theme 3 choropleth, race/ethnicity:
    const theme3SVI = new FeatureLayer({
    url: "https://services.arcgis.com/HRPe58bUyBqyyiCt/arcgis/rest/services/SVI2022_US_tract__TX/FeatureServer", // created new hosted layer for edits
    renderer: theme3SVIRenderer,
    popupTemplate: theme3SVIPopup,
    opacity: 0.3,
    title: "SVI Theme 3 - Racial & Ethnic Minority Status",
    visible: false, // layer is de-selected on-load
    customDescription: "SVI Theme 3 ranks relative vulnerability of each tract based on racial & ethnic minority status "
    });

    // census tracts feature layer - theme 4 choropleth, housing and transportation:
    const theme4SVI = new FeatureLayer({
    url: "https://services.arcgis.com/HRPe58bUyBqyyiCt/arcgis/rest/services/SVI2022_US_tract__TX/FeatureServer", // created new hosted layer for edits
    renderer: theme4SVIRenderer,
    popupTemplate: theme4SVIPopup,
    opacity: 0.3,
    title: "SVI Theme 4 - Housing Type & Transportation",
    visible: false, // layer is de-selected on-load
    customDescription: "SVI Theme 4 ranks relative vulnerability of each tract based on 5 factors related to housing type & transportation "
    });

    // census tracts feature layer - population density:
    const density = new FeatureLayer({
    url: "https://services.arcgis.com/HRPe58bUyBqyyiCt/arcgis/rest/services/SVI2022_US_tract__TX/FeatureServer", // created new hosted layer for edits
    renderer: densityRenderer,
    popupTemplate: densityPopup,
    opacity: 0.3,
    title: "Population Density",
    visible: false, // layer is de-selected on-load
    customDescription: "Represents population density within each tract as people per square mile"
    });

    // combine choropleths into one demographic layer:
    const demoLayer = new GroupLayer({
        title: "Demographic Categories",
        visibilityMode: "exclusive", // sets radio-button style for sub-layers
        layers: [density, theme4SVI, theme3SVI, theme2SVI, theme1SVI, compositeSVI],
        visible: false, // layer is de-selected on-load
        customDescription: "This layer displays a choropleth (colored) visualization of the selected demographic sub-category. " +
        "Click each tract to reveal details for the selected demographic"
    });

    // combine demo layer + tract outlines into one census tract layer:
    const tractLayer = new GroupLayer({
        title: "Census Tract Demographics",
        visibilityMode: "independent", // all layers on/off w/ group-layer parent
        layers: [demoLayer, overallTract],
        customDescription: "This parent layer houses nested options to display tract-level demographic data from the US Census Bureau"
    });

    ////////////////////

//** Add Feature Layers to Map:
    map.addMany([tractLayer, floodLayer]);
      
    ////////////////////

//** Widgets and Customization: 
    //** Basemap Galery:
    // basemap ids for custom basemap gallery: 
    // community, charted territory, navigation, and antique are all single layer vector basemaps so labels render below layers
    // ^ would require custom vector tile style editor replacement for each to render labels on top of layers... time intensive, low value for effort
    const chartedTerritoryBasemap = new Basemap({id: "charted-territory", portalItem: {id: "303e75b27af043fd835c981ab9accf84"}});
    const communityBasemap = new Basemap({id: "community", portalItem: {id: "184f5b81589844699ca1e132d007920e"}});
    const humanGRGBasemap = new Basemap({id: "human-grg", portalItem: {id: "6a6bf92e7824417db632aa1d058a13b4"}});
    const humanGRGDarkBasemap = new Basemap({id: "human-grg-dark", portalItem: {id: "69b9605f8a734c6f861148bb8e5a1f40"}});
    const newspaperBasemap = new Basemap({id: "newspaper", portalItem: {id: "e3c062eedf8b487b8bb5b9b08db1b7a9"}}); // looks kinda meh
    const antiqueBasemap = new Basemap({id: "antique", portalItem: {id: "b69f2876ce4c4e9db185cdc857fcebc7"}});
    const terrainBasemap = new Basemap({id: "terrain", portalItem: {id: "2ef1306b93c9459ca7c7b4f872c070b9"}});

    // basemap gallery widget:
    const basemapGallery = new BasemapGallery({
    view: view,
    source: new LocalBasemapsSource({ // comment out "source" bracket for full esri default basemap gallery
        basemaps: [topoBasemap, terrainBasemap, communityBasemap, chartedTerritoryBasemap, humanGRGBasemap, humanGRGDarkBasemap, 
        Basemap.fromId("hybrid"), Basemap.fromId("streets-navigation-vector"),antiqueBasemap,] //newspaperBasemap, // style is distracting //Basemap.fromId("streets-vector"), // streets is too orange 
    })
    });
    const basemapExpand = new Expand({ // put basemap gallery widget in an expandable tab 
        view: view,
        content: basemapGallery,
        group: "top-right-tools", // group w/ layer list so only one can be expanded at a time
        expandTooltip: "Select Basemap", // text displayed on hover
    });
    view.ui.add(basemapExpand, "top-right"); //set expandable tab location 

    //** Layer-Toggle:
    // initialization fx: 
    const initializeLayerList = (event) => { // sets default conditions for layer list display
            const { item } = event;
        if (item.layer.title === "Census Tract Demographics") // overall demographic group layer open by default
            {item.open = true;}
        if (item.layer.title === "Census Tract Demographics" || item.layer.title === "Demographic Categories") { // sub-layers collapse if parent group layer not checked
        reactiveUtils.watch(
          () => item.layer.visible,
          (isVisible) => {
            if (isVisible) {item.open = true;}
            else { item.open = false;}
          });}
        // internal info panel - create div container:
        const infoDiv = document.createElement("div");
        infoDiv.style.padding = "8px";
        infoDiv.style.fontSize = "11px";
        infoDiv.style.backgroundColor = "#f7fbff"
        // fx for refreshing content:
        const updatePanelContent = () => {
            const description =
                item.layer.customDescription || "No additional information available for this layer.";
                infoDiv.innerHTML = description;
        };
        // call content initially:
        updatePanelContent();
        // create panel w/ div content
        item.panel = {
            content: infoDiv,
            className: "esri-icon-description",
            title: "Layer Description",
            open: false
        };
        // watch fx to call refresh content ea. open instance
        reactiveUtils.watch(
        () => item.panel.open,
        (isOpen) => {
        if (isOpen) {updatePanelContent();}
        });
    };

    // on-map layer list widget:
    const mapLayerList = new LayerList({
        view: view,
        listItemCreatedFunction: initializeLayerList,
    });
    const layerExpand = new Expand({ // put on-map layer list into an expandable widget
        view: view,
        //content: layerList,
        content: mapLayerList,
        group: "top-right-tools", // group w/ basemap gallery so only one can be expanded at a time
        expandTooltip: "Select Map Layers", // title display on hover
    });
    view.ui.add(layerExpand, "top-right"); // set layer-toggle button location

    // separate layer list instance for inserting into side-panel:
    const sidePanelLayerList = new LayerList ({
        view: view,
        listItemCreatedFunction: initializeLayerList,
        container: "layer-content"
    })

    //** Legend Elements:
    // legend constructor:
    const legend = new Legend ({
      view: view,
      layerInfos: [{layer: floodLayer},{layer: tractLayer},],
    });
    const legendExpand = new Expand ({ // put legend in expandable widget:
      view: view,
      content: legend,
      expandTooltip: "Open Legend",
      group: "bottom-left-tools",
    });
    view.ui.add(legendExpand, "top-left"); // set legend location

    // separate legend instance for inserting into side-panel:
    const legend_2 = new Legend ({
      view: view,
      container: "legend-content", // html container -> div in side panel content
      layerInfos: [{layer: floodLayer},{layer: tractLayer},],
    });

    //** Map Info Box:
    // info box widget:
    const infoBox = document.getElementById("info-box")

    const infoTip = new Expand ({
        view: view,
        expandIconClass: "esri-icon-notice-round",
        group: "bottom-left-tools",
        expandTooltip: "Information",
        content: infoBox
    })
    view.ui.add(infoTip, "bottom-left")

    //** Other Widgets:
    // reset default view widget:
    const reset = new Home({
        view: view,
        group: "bottom-left-tools"
    })
    view.ui.add(reset, "bottom-left") // set reset button location

    /* //locate widget: // removed to reduce clutter, search has option to use current location anyways
        // const locate = new Locate({
        // view: view,
        // group: "bottom-left-tools"
        // });
        // view.ui.add(locate, "bottom-left"); // set locate button location
    */
    
    // search widget:
    const search = new Search({
    view: view
    });
    const searchExpand = new Expand ({ // put search into expandable widget
        view: view,
        content: search,
        group: "bottom-left-tools",
        expandTooltip: "Search" // title display on hover
    })
    view.ui.add(searchExpand, "bottom-left"); // set search bar location

    // move +/- zoom buttons:
    view.ui.move("zoom", "bottom-right");

    // fullscreen widget:
    const fullscreen = new Fullscreen ({
        view: view,
        element: document.getElementById("all-site"), // parent div element, side panel and header still render fullscreen 
    });
    view.ui.add(fullscreen, "bottom-right");

    ////////////////////

//** Watch, ReactiveUtil fx, Event-Listeners:

    // tract overview pop-up disappears when demographic layer selected: (couldn't get it to de-prioritize instead)
    reactiveUtils.watch(
    () => demoLayer.visible,
    (isVisible) => {overallTract.popupEnabled = !isVisible;},
    { initial: true } // state is set right as map loads
    );

    // update open pop-up template when layer selection changes: (bug-ish but it seems to close popup when it fails which would be next intent anyways)
    view.when(() => {
    reactiveUtils.watch( 
    () => view.map.allLayers.map((layer) => layer.visible), // watch layer visibility in map view
    () => {if (view.popup.visible ) {view.popup.open({fetchFeatures: true});}} // if a popup is open, re-query visible layer & load PopupTemplate
    );
    });

    // select parent layer when sub-layer is selected: (if drop-down expanded and an option is picked, turns parent layer on if it's off)
    // demo layer:
    demoLayer.layers.forEach((sublayer) => {
    reactiveUtils.watch(
    () => sublayer.visible,
    (isVisible) => {
        if (!isVisible) return;
        if (!demoLayer.visible) {demoLayer.visible = true;}
        if (!tractLayer.visible) {tractLayer.visible = true;}}
    );
    });
    // tract layer:
    tractLayer.layers.forEach((sublayer) => {
    reactiveUtils.watch(
    () => sublayer.visible,
    (isVisible) => {
        if (!isVisible) return;
        if (!tractLayer.visible) {tractLayer.visible = true;}}
    );
    });

    // close open expanded widgets if pop-up is docked: (top-right)
    reactiveUtils.when(
    () => view.popup?.visible && view.popup?.dockEnabled,
    () => {
        basemapExpand.expanded = false;
        layerExpand.expanded = false;
    });

    // 'home' widget resets to default basemap: (wanted to reset to original layer selection as well)
    reset.on("go", () => {map.basemap = topoBasemap;});

    // reject selection (pop-ups) for clicks too close to widget expanders:
    const radius = 50; // pixel search radius around widgets for rejecting clicks
    
    view.on("click", (event) => {
    // retreive widget's DOM element 
    const layerExpandNode = layerExpand.container 
    const legendExpandNode = legendExpand.container
    const viewRect = view.container.getBoundingClientRect();
    // reject clicks too close to layer list widget
    if (layerExpandNode) {
        const rect = layerExpandNode.getBoundingClientRect();
        // convert widget screen bounds relative to the MapView container
        const left = rect.left - viewRect.left;
        const right = rect.right - viewRect.left;
        const top = rect.top - viewRect.top;
        const bottom = rect.bottom - viewRect.top;
        // locate closest point on widget's bounding box to the click
        const closestX = Math.max(left, Math.min(event.x, right));
        const closestY = Math.max(top, Math.min(event.y, bottom));
        // calculate Euclidean dist in pixels
        const distance = Math.hypot(event.x - closestX, event.y - closestY);
        // cancel selection/hitTest if within the set radius
        if (distance <= radius) {event.stopPropagation(); return;}}
    // reject clicks too close to legend widget
    if (legendExpandNode) {
        const rect = legendExpandNode.getBoundingClientRect();
        // Convert widget screen bounds relative to the MapView container
        const left = rect.left - viewRect.left;
        const right = rect.right - viewRect.left;
        const top = rect.top - viewRect.top;
        const bottom = rect.bottom - viewRect.top;
        // locate closest point on widget's bounding box to the click
        const closestX = Math.max(left, Math.min(event.x, right));
        const closestY = Math.max(top, Math.min(event.y, bottom));
        // calculate Euclidean dist in pixels
        const distance = Math.hypot(event.x - closestX, event.y - closestY);
        // cancel selection/hitTest if within the set radius
        if (distance <= radius) {event.stopPropagation(); return;}}
    // normal hitTest / layer selection logic otherwise
    view.hitTest(event).then((response) => {});
    });

    // event listener for opening side panel:
    const panelButton = document.getElementById('panel-button');
    const sidePanel = document.getElementById('side-panel');
    let toggle = true;

    panelButton?.addEventListener('click', () => {
    if (toggle) { 
        view.padding = {left: 300} 
        sidePanel.style.marginLeft = `${0}px` // open if closed
        view.ui.remove(legendExpand, "top-left") // remove on-map legend widget if panel open
        view.ui.remove(layerExpand, "top-right") // remove on-map layer widget if panel open
        panelButton.title = "Close Panel View"
    } else {
        sidePanel.style.marginLeft = `${-280}px` // close if open
        view.ui.add(legendExpand, "top-left") // add back on-map legend widget if panel closes
        view.ui.add(layerExpand, "top-right") // add back on-map layer widget if panel closes
        view.padding = {left: defaultPadding}
        panelButton.title = "Open Panel View"
    }
    toggle = !toggle; // reverse state after each click
    });

    // event listener for map layer & legend buttons in side panel:
    const panelToggle = document.getElementById("toggle-control");
    const panelLayerList = document.getElementById("layer-content");
    const panelLegend = document.getElementById("legend-content");

    panelToggle.addEventListener("calciteSegmentedControlChange", (event) => {
        const showLegend = event.target.value === "legend-content"; // legend-content is hidden by default in html
        panelLayerList.hidden = showLegend; // control radio buttons to swap if legend is shown or hidden
        panelLegend.hidden = !showLegend;
    });

    // close info tip if map selection is made:
    view.on("click", () => {
    if (infoTip.expanded) {infoTip.collapse();}
    });

    //////////////////// the end ////////////////////
});