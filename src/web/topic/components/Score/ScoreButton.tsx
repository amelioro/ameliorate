import { useTheme } from "@emotion/react";
import { type ButtonProps, type PaletteColor } from "@mui/material";
import { MouseEventHandler, forwardRef } from "react";

import { StyledButton } from "@/web/topic/components/Score/ScoreButton.styles";
import { ScoreCompare } from "@/web/topic/components/Score/ScoreCompare";
import { type DisplayScore } from "@/web/topic/utils/graph";
import { indicatorLengthRem } from "@/web/topic/utils/nodeDecoration";
import {
  AggregationMode,
  getDisplayScore,
  getScoreColor,
  getScoreMeaning,
} from "@/web/topic/utils/score";

export const buttonDiameterRem = indicatorLengthRem; //rem

interface ScoreButtonProps {
  onClick?: MouseEventHandler;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  zoomRatio?: number;
  userScores: Record<string, DisplayScore>;
  aggregationMode: AggregationMode;
  className?: string;
}

/**
 * Forwarding ref so that MUI tooltip can wrap this button https://mui.com/material-ui/react-tooltip/#custom-child-element
 */
export const ScoreButton = forwardRef<HTMLButtonElement, ScoreButtonProps>(
  function ScoreButton(props, ref) {
    const {
      onClick,
      onMouseEnter,
      onMouseLeave,
      zoomRatio = 1,
      userScores,
      aggregationMode,
      className = "",
      /**
       * I guess MUI Tooltip passes other props here, see https://mui.com/material-ui/react-tooltip/#custom-child-element
       */
      ...restProps
    } = props;

    const numPerspectives = Object.keys(userScores).length;
    const aggregating = numPerspectives > 1;
    // when showing the average, seeing a small score distribution via pie seems like nice context.
    // when showing disagreement, the color relevant to the disagreement score seems more useful.
    const showComparisonPie = aggregating && aggregationMode === "average";
    const scoreMeaning = getScoreMeaning(numPerspectives, aggregationMode);

    const theme = useTheme();

    const buttonScore = getDisplayScore(Object.values(userScores), aggregationMode);
    const scoreColorName = getScoreColor(buttonScore, scoreMeaning);
    const scoreColor = scoreColorName as ButtonProps["color"]; // not sure how to type this without type assertion, while still being able to access palette with it
    const scorePaletteColor = theme.palette[scoreColorName] as PaletteColor; // not sure how to guarantee this type, since palette has non-PaletteColor keys

    return (
      <>
        <StyledButton
          ref={ref}
          {...restProps}
          variant="contained"
          color={scoreColor}
          // no hover color change: the score popper appears in front of this button on
          // hover/click, so darkening on hover and then swapping to the popper flickered
          sx={{ "&:hover": { backgroundColor: scorePaletteColor.main } }}
          onClick={onClick}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          buttonDiameter={buttonDiameterRem}
          zoomRatio={zoomRatio}
          className={
            "shadow-none border border-solid border-neutral-main" +
            ` ${showComparisonPie ? "pointer-events-none z-0 bg-transparent" : ""}` +
            ` ${onClick ? "" : "pointer-events-none"}` +
            ` ${className}`
          }
        >
          {showComparisonPie && (
            <div
              // behind the button so the score shows in front of the pie
              className="absolute z-[-1] size-full"
            >
              <ScoreCompare userScores={userScores} type="button" />
            </div>
          )}

          {buttonScore}
        </StyledButton>
      </>
    );
  },
);
