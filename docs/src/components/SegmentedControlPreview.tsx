import { SegmentedControl, SegmentedControlItem } from "@refineui/react";
import { Look, Looks } from "./PreviewFrame";

export default function SegmentedControlPreview() {
    return (
        <Looks>
            <Look>
                <SegmentedControl aria-label="View" defaultValue="overview">
                    <SegmentedControlItem value="overview">Overview</SegmentedControlItem>
                    <SegmentedControlItem value="analytics">Analytics</SegmentedControlItem>
                    <SegmentedControlItem value="reports">Reports</SegmentedControlItem>
                    <SegmentedControlItem value="settings">Settings</SegmentedControlItem>
                </SegmentedControl>
            </Look>
            <Look>
                <SegmentedControl aria-label="Display" defaultValue="grid" block>
                    <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
                    <SegmentedControlItem value="list">List</SegmentedControlItem>
                    <SegmentedControlItem value="map" disabled>Map</SegmentedControlItem>
                </SegmentedControl>
            </Look>
        </Looks>
    );
}
