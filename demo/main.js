// The demo: common sap.m controls, and a switch between the glass theme and SAP Horizon, through
// UI5's own Theming API.
sap.ui.define(["sap/ui/core/mvc/XMLView", "sap/ui/core/mvc/Controller", "sap/ui/core/Theming"], async (XMLView, Controller, Theming) => {
	"use strict";
	const dark = () => Theming.getTheme().endsWith("_dark");
	const Main = Controller.extend("demo.Main", {
		onInit() {
			this.byId("glass").setSelectedKey(Theming.getTheme().startsWith("abnamo_glass") ? "glass" : "horizon");
		},
		onGlass(event) {
			const base = event.getParameter("item").getKey() === "glass" ? "abnamo_glass" : "sap_horizon";
			Theming.setTheme(base + (dark() ? "_dark" : ""));
		}
	});
	const view = await XMLView.create({
		definition: `
<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m" xmlns:core="sap.ui.core" xmlns:f="sap.f" xmlns:l="sap.ui.layout">
	<App autoFocus="false">
		<Page title="ui5-glass-theme" class="sapUiContentPadding">
			<headerContent>
				<SegmentedButton id="glass" selectionChange="onGlass" contentMode="ContentFit">
					<items>
						<SegmentedButtonItem key="glass" text="Glass"/>
						<SegmentedButtonItem key="horizon" text="SAP Horizon"/>
					</items>
				</SegmentedButton>
			</headerContent>
			<MessageStrip text="abnamo_glass: a UI5 theme on top of SAP Horizon. The same controls; only the theme differs." showIcon="true" class="sapUiSmallMarginBottom"/>
			<l:Grid defaultSpan="XL4 L4 M6 S12">
				<Panel headerText="Travel request" class="sapUiNoContentPadding">
					<VBox class="sapUiSmallMargin">
						<Label text="Destination" labelFor="destination"/>
						<Input id="destination" value="Warsaw"/>
						<Label text="Travel status" labelFor="status"/>
						<Select id="status" width="100%">
							<core:Item key="open" text="Open"/>
							<core:Item key="accepted" text="Accepted"/>
						</Select>
						<HBox justifyContent="End" class="sapUiSmallMarginTop">
							<Button text="Cancel" class="sapUiTinyMarginEnd"/>
							<Button text="Accept travel" type="Emphasized"/>
						</HBox>
					</VBox>
				</Panel>
				<Panel headerText="Recent travels" class="sapUiNoContentPadding">
					<List>
						<StandardListItem title="Manage Travels" description="4,136 · Open" info="Open" infoState="Information" type="Navigation"/>
						<StandardListItem title="Business trip" description="4,137 · Accepted" info="Accepted" infoState="Success" type="Navigation"/>
						<StandardListItem title="Conference" description="4,138 · Rejected" info="Rejected" infoState="Error" type="Navigation"/>
					</List>
				</Panel>
				<VBox>
					<GenericTile header="Open travels" subheader="this month" class="sapUiTinyMarginEnd sapUiTinyMarginBottom">
						<TileContent><NumericContent value="42" valueColor="Good" icon="sap-icon://flight"/></TileContent>
					</GenericTile>
					<HBox wrap="Wrap">
						<CheckBox text="Notify me" selected="true"/>
						<Switch state="true" class="sapUiTinyMarginBegin"/>
					</HBox>
					<RatingIndicator value="4"/>
					<ProgressIndicator percentValue="70" displayValue="70%" state="Information"/>
				</VBox>
			</l:Grid>
		</Page>
	</App>
</mvc:View>`,
		controller: new Main()
	});
	view.placeAt("content");
});
