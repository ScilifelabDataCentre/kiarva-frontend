// split out API calls and UI into separate server and client components? Should be doable, but could be
// a bit complicated.

"use client";

import { ReactElement, useEffect, useState } from "react";
import FrequencyPlotComponent from "@/components/FrequencyPlotComponent";
import {
  IGeneFrequencyData,
} from "@/interfaces/types";
import {
  getAminoAcidPopulationFrequencies,
  getAminoAcidSuperpopulationFrequencies,
  getTopLevelAlleleAA,
} from "@/lib/APIcalls";
import {
  populationSubsets,
  subPopulations,
  superPopulationColorsDict,
  superPopulations,
} from "@/content/localPlotData";

// Main function to render the PlotPage component
export default function AminoAcidPlot(prop: { selectedAllele: string }): ReactElement {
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

  const [topAlleleAA, setTopAlleleAA] = useState<string>("");

  async function getGeneFreqData(allele: string) {
    setSuperpopFreqAPIData(
      await getAminoAcidSuperpopulationFrequencies(allele),
    );
    setPopFreqAPIData(await getAminoAcidPopulationFrequencies(allele));
  }

  // Fetch gene frequency data when allele dropdown changes
  useEffect(() => {
    if (prop.selectedAllele) {
      getTopLevelAlleleAA(prop.selectedAllele).then((allele) =>
        setTopAlleleAA(allele),
      );
    } else {
      setSuperpopFreqAPIData([]);
      setPopFreqAPIData([]);
    }
  }, [prop.selectedAllele]);

  // Fetch gene frequency data when allele dropdown changes
  useEffect(() => {
    if (topAlleleAA) {
      getGeneFreqData(topAlleleAA);
    } else {
      setSuperpopFreqAPIData([]);
      setPopFreqAPIData([]);
    }
  }, [topAlleleAA]);

  // Render the component
  return (
    <>
      <section aria-labelledby="frequency-plot-heading">
        <h2 id="frequency-plot-heading" className="sr-only">
          Population frequency plot
        </h2>
        <FrequencyPlotComponent
          superpopulationAPIData={superpopFreqAPIData}
          superpopulationColors={superPopulationColorsDict}
          populationAPIData={popFreqAPIData}
          superpopulationRegions={populationSubsets}
        />
      </section>
    </>
  );
}
