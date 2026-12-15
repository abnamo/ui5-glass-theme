// The demo: common sap.m controls, and a switch between the glass themes (teal, blue) and SAP
// Horizon, through UI5's own Theming API. The system's dark mode picks the glass's _dark variant, also
// when it changes while the page is open (Horizon stays sap_horizon: @abnamo/openui5 has no sap_horizon_dark).
sap.ui.define(["sap/ui/core/mvc/XMLView", "sap/ui/core/mvc/Controller", "sap/ui/core/Theming"], async (XMLView, Controller, Theming) => {
	"use strict";
	const THEMES = { teal: "abnamo_glass", blue: "abnamo_glass_blue", horizon: "sap_horizon" };
	const darkMode = matchMedia("(prefers-color-scheme: dark)");
	const variant = (theme) => theme.startsWith("abnamo_glass") && darkMode.matches ? `${theme}_dark` : theme;
	const light = () => Theming.getTheme().replace(/_dark$/, "");
	Theming.setTheme(variant(light()));
	darkMode.addEventListener("change", () => Theming.setTheme(variant(light())));
	const Main = Controller.extend("demo.Main", {
		onInit() {
			this.byId("glass").setSelectedKey(Object.keys(THEMES).find((key) => THEMES[key] === light()));
		},
		onGlass(event) {
			Theming.setTheme(variant(THEMES[event.getParameter("item").getKey()]));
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
						<SegmentedButtonItem key="teal" text="Teal"/>
						<SegmentedButtonItem key="blue" text="Blue"/>
						<SegmentedButtonItem key="horizon" text="SAP Horizon"/>
					</items>
				</SegmentedButton>
			</headerContent>
			<MessageStrip text="UI5 themes on top of SAP Horizon: the same controls; only the theme differs." showIcon="true" class="sapUiSmallMarginBottom"/>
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
