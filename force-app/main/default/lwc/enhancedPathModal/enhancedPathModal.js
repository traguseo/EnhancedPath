/**
 * Created by Tyler on 7/13/2025.
 */

import { api } from "lwc";
import LightningModal from "lightning/modal";
import { updateRecord } from "lightning/uiRecordApi";

export default class EnhancedPathModal extends LightningModal {
    @api recordId;
    @api recordTypeId;
    @api objectApiName;
    @api fieldApiName;
    @api fieldLabel;
    @api flowApiName;
    @api flowInputVariables;
    @api dependentFields;
    @api optionalFields;
    @api selectedLabel;
    @api selectedValue;
    @api showDependentFields = false;
    @api showFlow = false;
    @api groupLabel;
    @api groupedValues = [];
    isLoading = true;
    selectedGroupedValue;

    get hasDependentFields() {
        return this.dependentFields && this.dependentFields.length > 0;
    }

    get hasOptionalFields() {
        return this.optionalFields && this.optionalFields.length > 0;
    }

    get picklistFieldLabel() {
        return `Select a ${this.groupLabel} ${this.fieldLabel}:`;
    }

    get disableConfirmSelectionButton() {
        return this.isLoading || !this.selectedGroupedValue;
    }

    get editFormLargeDeviceColumnSize() {
        return this.optionalFields?.length > 0 && this.dependentFields?.length > 0 ? 6 : 12;
    }

    handleFormLoaded(event) {
        this.isLoading = false;
    }

    handleFlowStatusChange(event) {
        console.log("ENHANCEDPATH-Flow status change event: ", event.detail.status);
        if (event.detail.status === "STARTED") {
            this.isLoading = false;
        } else if (event.detail.status === "ERROR") {
            this.close({ enhancedPathStatus: "error", error: event.detail });
        } else if (event.detail.status === "FINISHED" || event.detail.status === "FINISHED_SCREEN") {
            let outputVariables = event.detail.outputVariables || [];
            console.log("ENHANCEDPATH-Flow output variables: ", outputVariables);
            if (
                outputVariables.length > 0 &&
                outputVariables.some((variable) => variable.name === "enhancedPathOverride" && variable.value === true)
            ) {
                this.close({
                    enhancedPathStatus: "override",
                    toastTitle: outputVariables.find((variable) => variable.name === "toastTitle")?.value,
                    toastMessage: outputVariables.find((variable) => variable.name === "toastMessage")?.value,
                    toastVariant: outputVariables.find((variable) => variable.name === "toastVariant")?.value,
                    recordIdToRedirectTo: outputVariables.find((variable) => variable.name === "recordIdToRedirectTo")
                        ?.value
                });
            } else {
                this.close({
                    enhancedPathStatus: "success",
                    recordIdToRedirectTo: outputVariables.find((variable) => variable.name === "recordIdToRedirectTo")
                        ?.value
                });
            }
        }
    }

    handleRecordFormSubmit(event) {
        event.preventDefault();
        this.disableClose = true;
        this.isLoading = true;
        let fields = {};
        fields.Id = this.recordId;
        Object.entries(event.detail.fields).forEach(([key, value]) => {
            fields[key] = value;
        });
        console.log("ENHANCEDPATH-Submitting fields from dependent fields record edit form: ", fields);
        updateRecord({ fields })
            .then(() => {
                this.disableClose = false;
                this.close({ enhancedPathStatus: "success" });
            })
            .catch((error) => {
                this.disableClose = false;
                this.close({ enhancedPathStatus: "error", error: error });
            });
    }

    handleGroupedValueChange(event) {
        this.selectedGroupedValue = event.detail.value;
    }

    handleGroupingFormSubmit(event) {
        event.preventDefault();
        this.disableClose = false;
        this.isLoading = true;
        console.log("ENHANCEDPATH-Submitting grouping selection: ", this.selectedGroupedValue);
        this.close({
            enhancedPathStatus: "groupingSelected",
            groupingValue: this.selectedGroupedValue,
            groupingLabel: this.groupedValues.find((option) => option.value === this.selectedGroupedValue)?.label
        });
    }
}
