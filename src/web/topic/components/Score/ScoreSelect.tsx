import { useTheme } from "@emotion/react";
import { type PaletteColor } from "@mui/material";
import { Data } from "react-minimal-pie-chart/types/commonTypes";

import { possibleDisplayScores } from "@/common/userScore";
import { CustomDataEntry, PieChart } from "@/web/topic/components/Score/PieChart";
import { setScore } from "@/web/topic/diagramStore/actions";
import { DisplayScore } from "@/web/topic/utils/graph";
import { getScoreColor } from "@/web/topic/utils/score";

interface Props {
  username: string;
  graphPartId: string;
  currentScore: DisplayScore;
  onSelect: () => void;
}

export const ScoreSelect = ({ username, graphPartId, currentScore, onSelect }: Props) => {
  const theme = useTheme();

  const data: Data<CustomDataEntry> = possibleDisplayScores.map((score) => {
    const scoreColor = getScoreColor(score, "importance");
    const paletteColor = theme.palette[scoreColor] as PaletteColor; // not sure how to guarantee this type, since palette has non-PaletteColor keys

    return {
      value: 1,
      // the currently-selected score uses its dark shade by default (the same shade hovered
      // segments use) so the current value is still visible now that the center button is not
      // duplicated in the popper
      color: score === currentScore ? paletteColor.dark : paletteColor.main,
      hoverColor: paletteColor.dark,
      key: score,
    };
  });

  return (
    <PieChart
      onClick={(segmentData) => {
        setScore(username, graphPartId, segmentData.key as DisplayScore);
        onSelect();
      }}
      customData={data}
      startAngle={-90 - 360 / possibleDisplayScores.length / 2} // shift first slice to top center
    />
  );
};
