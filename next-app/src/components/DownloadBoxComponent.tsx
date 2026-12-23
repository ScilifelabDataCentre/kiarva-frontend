"use client";

import React from "react";
import { DownloadBoxComponentProps } from "@/interfaces/types";
import { Checkbox } from "@/components/ui/checkbox"

// Define the DownloadBoxComponent as a functional component that takes DownloadBoxComponentProps as props
const DownloadBoxComponent: React.FC<DownloadBoxComponentProps> = ({
  geneSegment,
  geneObjectArray,
  selectedGenes,
  setSelectedGenes,
}) => {
  // Filter available genes from the geneObjectArray
  const availableGeneObjectArray = geneObjectArray.filter(
    (gene) => gene.isAvailable
  );

  // The segment counts as selected when every available gene is
  const wholeGeneSegmentSelected =
    selectedGenes.length > 0 &&
    selectedGenes.length === availableGeneObjectArray.length;

  return (
    <fieldset className="basis-1/6 rounded-2xl mt-4 lg:mt-6 bg-white shadow-lg hover:shadow-2xl">
      <legend className="sr-only">{geneSegment} gene selection</legend>
      <label 
        className="flex flex-row label text-black justify-start gap-2 cursor-pointer rounded-md mx-4 px-2 py-2 my-3 hover:bg-neutral"
      >
        <Checkbox 
          checked={wholeGeneSegmentSelected} 
          onCheckedChange={() => {
            setSelectedGenes(
              wholeGeneSegmentSelected
                ? []
                : availableGeneObjectArray.map((gene) => gene.name)
            );
          }}
          aria-label={`Select all ${geneSegment} genes`}
           />
        <span className="label-text font-bold tracking-wide">
          {geneSegment}
        </span>
      </label>
      <div className="grow mx-8 border-t border-secondary/30"></div>

      {/* Map through the geneObjectArray and create a clickable item for each gene */}
      {geneObjectArray.map((gene, index) => (
        <label
          key={index}
          className={`flex flex-row label text-black justify-start gap-2 cursor-pointer rounded-md mx-4 px-2 py-2 my-2 hover:bg-neutral ${
            gene.isAvailable
              ? ""
              : "cursor-not-allowed pointer-events-none opacity-30"
          }`}
        >
          <Checkbox 
            checked={selectedGenes.includes(gene.name)} 
            disabled={!gene.isAvailable}
            aria-label={`Select ${gene.name}`}
            aria-disabled={!gene.isAvailable}
            onCheckedChange={() => {
              setSelectedGenes((prevGenesSelectedArray) => {
                if (!prevGenesSelectedArray.includes(gene.name)) {
                  // If the gene is not already selected, add it to the array
                  return [...prevGenesSelectedArray, gene.name];
                } else {
                  // If the gene is already selected, remove it from the array
                  return prevGenesSelectedArray.filter(
                    (selectedGene) => selectedGene !== gene.name
                  );
                }
              });
            }}
          />
          <span className="label-text">{gene.name}</span>
        </label>
      ))}
    </fieldset>
  );
};

export default DownloadBoxComponent;
