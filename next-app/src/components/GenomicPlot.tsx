"use client";

import { ReactElement, useEffect, useState } from "react";
import FrequencyPlotComponent from "@/components/FrequencyPlotComponent";
import {
  IGeneFrequencyData,
} from "@/interfaces/types";
import {
  getGenomicPopulationFrequencies,
  getGenomicSuperpopulationFrequencies,
} from "@/lib/APIcalls";
import {
  populationSubsets,
  subPopulations,
  superPopulationColorsDict,
  superPopulations,
} from "@/content/localPlotData";


// Main function to render the PlotPage component
export default function GenomicPlot(prop: { selectedAllele: string }): ReactElement {
  // Initialize superpopulation frequency data with zero values
  const superpopFreqDataNoSelection: IGeneFrequencyData[] = [];
  for (let i = 0; i < superPopulations.length; i++) {
    superpopFreqDataNoSelection.push({
      frequency: 0,
      n: 0,
      population: superPopulations[i],
    });
  }

  // Initialize population frequency data with zero values
  const popFreqDataNoSelection: IGeneFrequencyData[] = [];
  for (let i = 0; i < subPopulations.length; i++) {
    popFreqDataNoSelection.push({
      frequency: 0,
      n: 0,
      population: subPopulations[i],
    });
  }

  // State variables for selected dropdown values and fetched data
  const [superpopFreqAPIData, setSuperpopFreqAPIData] = useState<
    IGeneFrequencyData[]
  >(superpopFreqDataNoSelection);
  const [popFreqAPIData, setPopFreqAPIData] = useState<IGeneFrequencyData[]>(
    popFreqDataNoSelection
  );

  async function getGeneFreqData(allele: string) {
    setSuperpopFreqAPIData(await getGenomicSuperpopulationFrequencies(allele));
    setPopFreqAPIData(await getGenomicPopulationFrequencies(allele));
  }

  // Fetch gene frequency data when allele dropdown changes
  useEffect(() => {
    if (prop.selectedAllele) {
      const selectedAllele = prop.selectedAllele;
      getGeneFreqData(selectedAllele);
    } else {
      setSuperpopFreqAPIData([]);
      setPopFreqAPIData([]);
    }
  }, [prop.selectedAllele]);

  // Render the component
  return (
    <>
      <FrequencyPlotComponent
        superpopulationAPIData={superpopFreqAPIData}
        superpopulationColors={superPopulationColorsDict}
        populationAPIData={popFreqAPIData}
        superpopulationRegions={populationSubsets}
      />
    </>
  );
}
